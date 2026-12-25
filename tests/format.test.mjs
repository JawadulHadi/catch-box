import test from "node:test";
import assert from "node:assert/strict";

import { formatDate, shortUrl, timeAgo, toCsv } from "../src/lib/format.ts";

test("formatDate formats as DD/MM/YYYY", () => {
  assert.equal(formatDate("2026-09-30T12:00:00Z"), "30/09/2026");
});

test("shortUrl shortens long paths", () => {
  assert.equal(
    shortUrl("https://books.toscrape.com/catalogue/the-black-maria_991/index.html"),
    "books.toscrape.com/catalogue/the-black-maria_991/index.htm…",
  );
});

test("shortUrl returns the original value for invalid URLs", () => {
  assert.equal(shortUrl("not a url"), "not a url");
});

test("timeAgo handles null and recent values", () => {
  assert.equal(timeAgo(null), "never");
  assert.equal(timeAgo(new Date().toISOString()), "just now");
});

test("toCsv escapes quotes, commas, and formula-leading values", () => {
  const csv = toCsv(
    [
      { site: "a.com", note: 'He said "hi"', value: "=SUM(A1:A2)" },
      { site: "b.com", note: "line1\nline2", value: "+1" },
    ],
    ["site", "note", "value"],
  );

  assert.equal(
    csv,
    [
      "site,note,value",
      `a.com,"He said ""hi""",'=SUM(A1:A2)`,
      `b.com,"line1
line2",'+1`,
    ].join("\n"),
  );
});
