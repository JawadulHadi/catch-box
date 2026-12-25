import { parse } from "node-html-parser";

import type { RecipeField } from "./recipe-schema";

export { MAX_PAGINATION_PAGES } from "./recipe-schema.ts";
import { MAX_PAGINATION_PAGES } from "./recipe-schema.ts";
export type ExtractedFields = Record<string, string | null | string[]>;

export function extractFields(html: string, fields: RecipeField[]): ExtractedFields {
  const root = parse(html);
  const result: ExtractedFields = {};
  for (const field of fields) {
    const nodes = field.multiple
      ? root.querySelectorAll(field.selector)
      : [root.querySelector(field.selector)].filter((node) => node !== null);
    const values = nodes
      .map((node) =>
        field.attr ? (node.getAttribute(field.attr) ?? null) : node.text.trim() || null,
      )
      .filter((value): value is string => value !== null && value !== "");
    result[field.name] = field.multiple ? values : (values[0] ?? null);
  }
  return result;
}

export function mergePageFields(
  current: ExtractedFields,
  next: ExtractedFields,
  fields: RecipeField[],
): ExtractedFields {
  const merged = { ...current };
  for (const field of fields) {
    if (field.multiple) {
      const oldValues = Array.isArray(current[field.name]) ? (current[field.name] as string[]) : [];
      const newValues = Array.isArray(next[field.name]) ? (next[field.name] as string[]) : [];
      merged[field.name] = [...oldValues, ...newValues];
    } else if (merged[field.name] == null) {
      merged[field.name] = next[field.name] ?? null;
    }
  }
  return merged;
}

export function nextPageUrl(html: string, selector: string, currentUrl: string): string | null {
  const root = parse(html);
  const href = root.querySelector(selector)?.getAttribute("href");
  if (!href) return null;
  try {
    const url = new URL(href, currentUrl);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function crawlPages<T>(options: {
  startUrl: string;
  maxPages: number;
  fetchPage: (url: string) => Promise<{ status: number; html: string }>;
  extract: (html: string) => T;
  findNext: (html: string, currentUrl: string) => string | null;
  merge: (current: T | null, next: T) => T;
}): Promise<{ data: T; pagesFetched: number }> {
  const maxPages = Math.min(MAX_PAGINATION_PAGES, Math.max(1, Math.floor(options.maxPages)));
  const visited = new Set<string>();
  let currentUrl = options.startUrl;
  let data: T | null = null;
  let pagesFetched = 0;

  while (pagesFetched < maxPages && !visited.has(currentUrl)) {
    visited.add(currentUrl);
    const page = await options.fetchPage(currentUrl);
    if (page.status < 200 || page.status >= 300) {
      throw new Error(`The page answered with ${page.status}.`);
    }
    data = options.merge(data, options.extract(page.html));
    pagesFetched += 1;
    const next = options.findNext(page.html, currentUrl);
    if (!next || visited.has(next)) break;
    currentUrl = next;
  }

  if (data === null) throw new Error("No pages were available for extraction.");
  return { data, pagesFetched };
}
