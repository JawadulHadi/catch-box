import { test, expect } from "bun:test";
import { readFileSync } from "node:fs";

const ci = readFileSync(".github/workflows/ci.yml", "utf8");
const pkg = JSON.parse(readFileSync("package.json", "utf8"));

test("package test script uses Bun's test runner", () => {
  expect(pkg.scripts.test).toMatch(/^bun test\b/);
});

test("CI delegates tests to the package script", () => {
  expect(ci).toMatch(/run:\s*bun run test\b/);
  expect(ci).not.toMatch(/bun test\s+tests\//);
});
