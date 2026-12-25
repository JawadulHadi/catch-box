import assert from "node:assert/strict";
import test from "node:test";

import {
  MAX_PAGINATION_PAGES,
  paginationSchema,
  recipeFieldsSchema,
  recipeSchema,
  savedRecipeConfigSchema,
} from "../src/lib/recipe-schema.ts";
import { crawlPages, nextPageUrl } from "../src/lib/recipe-extractor.ts";

test("recipe fields allow multi-match selectors", () => {
  const parsed = recipeFieldsSchema.safeParse([
    { name: "prices", selector: ".price", multiple: true },
  ]);
  assert.equal(parsed.success, true);
});

test("recipe fields reject duplicate output names", () => {
  const parsed = recipeFieldsSchema.safeParse([
    { name: "title", selector: "h1" },
    { name: "title", selector: ".heading" },
  ]);
  assert.equal(parsed.success, false);
});

test("recipe fields reject invalid selectors and names", () => {
  assert.equal(recipeFieldsSchema.safeParse([{ name: "", selector: "h1" }]).success, false);
  assert.equal(recipeFieldsSchema.safeParse([{ name: "title", selector: "" }]).success, false);
});

test("pagination schema defaults to one page and rejects values over the hard cap", () => {
  assert.deepEqual(paginationSchema.parse({}), { maxPages: 1 });
  assert.equal(paginationSchema.safeParse({ maxPages: 6 }).success, false);
  assert.equal(paginationSchema.safeParse({ maxPages: 0 }).success, false);
  assert.equal(paginationSchema.safeParse({ maxPages: 2 }).success, false);
  assert.equal(
    paginationSchema.safeParse({ maxPages: MAX_PAGINATION_PAGES, nextSelector: "a.next" }).success,
    true,
  );
});

test("old array-form recipe data remains compatible", () => {
  const parsed = savedRecipeConfigSchema.parse([{ name: "title", selector: "h1" }]);
  assert.equal(parsed.pagination.maxPages, 1);
  assert.equal(parsed.pagination.nextSelector, undefined);
});

test("next-page links resolve relative to the current page", () => {
  assert.equal(
    nextPageUrl(
      '<a class="next" href="?page=2">Next</a>',
      "a.next",
      "https://shop.example/list?page=1",
    ),
    "https://shop.example/list?page=2",
  );
});

test("crawl enforces hard cap and stops cyclic pagination links", async () => {
  const requested = [];
  const result = await crawlPages({
    startUrl: "https://shop.example/list?page=1",
    maxPages: 500,
    fetchPage: async (url) => {
      requested.push(url);
      return { status: 200, html: `page-${requested.length}` };
    },
    extract: (html) => ({ values: [html] }),
    findNext: (_html, url) =>
      url.endsWith("page=5")
        ? "https://shop.example/list?page=1"
        : `https://shop.example/list?page=${requested.length + 1}`,
    merge: (current, next) => ({ values: [...(current?.values ?? []), ...next.values] }),
  });
  assert.equal(result.pagesFetched, 5);
  assert.equal(requested.length, 5);
});

test("crawl fails if a later page returns an error status", async () => {
  await assert.rejects(
    crawlPages({
      startUrl: "https://shop.example/list?page=1",
      maxPages: 3,
      fetchPage: async (_url) => ({ status: 503, html: "unavailable" }),
      extract: (html) => html,
      findNext: () => null,
      merge: (_current, next) => next,
    }),
    /503/,
  );
});

test("recipe URL must use HTTP or HTTPS", () => {
  const fields = [{ name: "title", selector: "h1" }];
  assert.equal(
    recipeSchema.safeParse({ site: "Shop", startUrl: "https://shop.example/item", fields }).success,
    true,
  );
  assert.equal(
    recipeSchema.safeParse({ site: "Shop", startUrl: "file:///etc/passwd", fields }).success,
    false,
  );
});
