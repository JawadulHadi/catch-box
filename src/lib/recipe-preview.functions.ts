import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertPublicUrl, fetchPublicPage } from "./public-fetch.server";
import { paginationSchema, recipeFieldsSchema } from "./recipe-schema";
import { crawlPages, extractFields, mergePageFields, nextPageUrl } from "./recipe-extractor";

export const previewRecipe = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        startUrl: z
          .string()
          .trim()
          .url()
          .max(2000)
          .regex(/^https?:\/\//i),
        fields: recipeFieldsSchema,
        pagination: paginationSchema.default({ maxPages: 1 }),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    assertPublicUrl(data.startUrl);
    const crawl = await crawlPages({
      startUrl: data.startUrl,
      maxPages: data.pagination.maxPages,
      fetchPage: fetchPublicPage,
      extract: (html) => extractFields(html, data.fields),
      findNext: (html, currentUrl) =>
        data.pagination.nextSelector
          ? nextPageUrl(html, data.pagination.nextSelector, currentUrl)
          : null,
      merge: (current, next) => mergePageFields(current ?? {}, next, data.fields),
    });
    return {
      pagesFetched: crawl.pagesFetched,
      fields: data.fields.map((field) => {
        const extracted = crawl.data[field.name];
        const values = Array.isArray(extracted)
          ? extracted
          : extracted === null || extracted === undefined
            ? []
            : [extracted];
        return {
          name: field.name,
          matches: values.length,
          values: values.slice(0, 10),
          truncated: values.length > 10,
        };
      }),
    };
  });
