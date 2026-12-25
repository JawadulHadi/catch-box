import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { parse } from "node-html-parser";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import { assertPublicUrl, fetchPublicPage } from "./public-fetch.server";
import { syncSheetForUser } from "./sheets.server";
import { recipeSchema, savedRecipeConfigSchema } from "./recipe-schema";
import type { RecipeField } from "./recipe-schema";
import { crawlPages, extractFields, mergePageFields, nextPageUrl } from "./recipe-extractor";

export type { RecipeField };

export const saveRecipe = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    recipeSchema.extend({ id: z.string().uuid().optional() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    assertPublicUrl(data.startUrl);
    const row = {
      site: data.site,
      start_url: data.startUrl,
      fields: {
        fields: data.fields,
        pagination: data.pagination,
      } as unknown as NonNullable<Json>,
    };
    const query = data.id
      ? context.supabase.from("scraper_recipes").update(row).eq("id", data.id).select("id").single()
      : context.supabase.from("scraper_recipes").insert(row).select("id").single();
    const { data: saved, error } = await query;
    if (error) throw new Error("We couldn't save that scraper. Please try again.");
    await context.supabase
      .from("scraper_jobs")
      .upsert(
        { site: data.site, owner_id: context.userId },
        { onConflict: "owner_id,site", ignoreDuplicates: true },
      );
    return { id: saved.id };
  });

export type RunResult = { outcome: "approved" | "caught"; message: string; catchId?: string };

export const runRecipe = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }): Promise<RunResult> => {
    const { data: recipe, error } = await context.supabase
      .from("scraper_recipes")
      .select("id, site, start_url, fields")
      .eq("id", data.id)
      .maybeSingle();
    if (error || !recipe) throw new Error("We couldn't find that scraper.");
    const { fields, pagination } = savedRecipeConfigSchema.parse(recipe.fields);
    const now = new Date().toISOString();
    const startedAt = Date.now();
    const logRun = (outcome: "approved" | "caught") =>
      context.supabase.from("scraper_runs").insert({
        owner_id: context.userId,
        site: recipe.site,
        outcome,
        duration_ms: Date.now() - startedAt,
      });

    const got: Record<string, string | null | string[]> = {};
    let reason: "blocked" | "page_changed" | "missing_info" | null = null;
    let trace: string | null = null;

    try {
      const crawl = await crawlPages({
        startUrl: recipe.start_url,
        maxPages: pagination.maxPages,
        fetchPage: fetchPublicPage,
        extract: (html) => extractFields(html, fields),
        findNext: (html, currentUrl) =>
          pagination.nextSelector ? nextPageUrl(html, pagination.nextSelector, currentUrl) : null,
        merge: (current, next) => mergePageFields(current ?? {}, next, fields),
      });
      Object.assign(got, crawl.data);
    } catch (err) {
      reason = "blocked";
      trace = err instanceof Error ? err.message : "We couldn't open the page.";
    }

    const missing = fields
      .map((field) => field.name)
      .filter((name) => {
        const value = got[name];
        return Array.isArray(value) ? value.length === 0 : !value;
      });
    if (!reason && missing.length === fields.length) {
      reason = "page_changed";
      trace = "None of the fields were found — the page layout may have changed.";
    } else if (!reason && missing.length > 0) {
      reason = "missing_info";
      trace = `Couldn't find: ${missing.join(", ")}.`;
    }

    if (!reason) {
      const { error: saveError } = await context.supabase.from("scraped_warehouse").upsert(
        {
          owner_id: context.userId,
          site: recipe.site,
          url: recipe.start_url,
          data: got as unknown as NonNullable<Json>,
        },
        { onConflict: "owner_id,url" },
      );
      if (saveError)
        throw new Error("The scrape worked, but we couldn't save it. Please try again.");
      await context.supabase
        .from("scraper_jobs")
        .update({ last_run_at: now, last_success_at: now })
        .eq("owner_id", context.userId)
        .eq("site", recipe.site);
      await context.supabase
        .from("scraper_recipes")
        .update({ last_run_at: now, last_result: "approved" })
        .eq("id", recipe.id);
      await logRun("approved");
      await syncSheetForUser(context.supabase, context.userId).catch(() => null);
      return {
        outcome: "approved",
        message: "Every field was found, so it went straight to Approved data.",
      };
    }

    const { data: caught, error: catchError } = await context.supabase
      .from("human_triage_queue")
      .insert({
        owner_id: context.userId,
        site: recipe.site,
        url: recipe.start_url,
        error_type: reason,
        error_trace: trace,
        raw_payload: got as unknown as NonNullable<Json>,
        missing_fields: missing,
      })
      .select("id")
      .single();
    if (catchError) throw new Error("We couldn't add this to your inbox. Please try again.");
    const { data: job } = await context.supabase
      .from("scraper_jobs")
      .select("failure_count")
      .eq("owner_id", context.userId)
      .eq("site", recipe.site)
      .maybeSingle();
    await context.supabase
      .from("scraper_jobs")
      .update({
        last_run_at: now,
        last_failure_at: now,
        failure_count: (job?.failure_count ?? 0) + 1,
      })
      .eq("owner_id", context.userId)
      .eq("site", recipe.site);
    await context.supabase
      .from("scraper_recipes")
      .update({ last_run_at: now, last_result: "caught" })
      .eq("id", recipe.id);
    await logRun("caught");
    return {
      outcome: "caught",
      message: trace ?? "Something needs a quick look.",
      catchId: caught.id,
    };
  });
