import assert from "node:assert/strict";
import test from "node:test";

import { INGEST_MAX_BODY_BYTES, ingestPayloadSchema } from "../src/lib/ingest-schema.ts";

test("ingest schema accepts a valid payload", () => {
  const parsed = ingestPayloadSchema.safeParse({
    url: "https://example.com/page",
    site: "example.com",
    reason: "missing_info",
    got: { title: "Hello" },
    missing: ["price"],
    error: "price not found",
  });
  assert.equal(parsed.success, true);
});

test("ingest schema rejects non-http urls and bad reason", () => {
  const badUrl = ingestPayloadSchema.safeParse({ url: "ftp://example.com" });
  assert.equal(badUrl.success, false);
  const badReason = ingestPayloadSchema.safeParse({ url: "https://x.com", reason: "nope" });
  assert.equal(badReason.success, false);
});

test("ingest schema enforces size-related limits", () => {
  const tooManyMissing = ingestPayloadSchema.safeParse({
    url: "https://x.com",
    missing: Array.from({ length: 51 }, (_, i) => `f${i}`),
  });
  assert.equal(tooManyMissing.success, false);
  assert.equal(INGEST_MAX_BODY_BYTES, 256 * 1024);
});
