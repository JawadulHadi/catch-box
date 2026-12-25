import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_MODEL,
  MAX_FIELDS,
  MAX_PAGE_TEXT_CHARS,
  resolveModelId,
  SUGGEST_TIMEOUT_MS,
} from "../src/lib/suggest-guardrails.ts";

test("resolveModelId accepts valid provider/model ids and falls back otherwise", () => {
  assert.equal(resolveModelId("anthropic/claude-sonnet-5.5"), "anthropic/claude-sonnet-5.5");
  assert.equal(resolveModelId("openai/gpt-5.4-mini"), "openai/gpt-5.4-mini");
  assert.equal(resolveModelId(""), DEFAULT_MODEL);
  assert.equal(resolveModelId(undefined), DEFAULT_MODEL);
  assert.equal(resolveModelId("not-a-model"), DEFAULT_MODEL);
  assert.equal(resolveModelId("anthropic/../../oops"), DEFAULT_MODEL);
});

test("suggest guardrails have safe limits", () => {
  assert.equal(MAX_FIELDS, 20);
  assert.equal(MAX_PAGE_TEXT_CHARS, 20000);
  assert.equal(SUGGEST_TIMEOUT_MS, 20000);
});
