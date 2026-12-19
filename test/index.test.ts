import { test } from "node:test";
import assert from "node:assert/strict";
import { deniedHosts, normalizeHost } from "../src/index.ts";

test("normalizeHost handles case, whitespace and trailing dot", () => {
  assert.equal(normalizeHost(" Origin.Reaver.de5.net. "), "origin.reaver.de5.net");
});

test("defaults are denied, including trailing-dot form", () => {
  const s = deniedHosts({});
  assert.ok(s.has("origin.grey.loc.cc"));
  assert.ok(s.has(normalizeHost("origin.cookie.kz.ci.")));
  assert.ok(!s.has("example.com"));
});

test("DENIED_HOSTS extends defaults", () => {
  const s = deniedHosts({ DENIED_HOSTS: '["Blocked.Example.com"]' });
  assert.ok(s.has("blocked.example.com"));
  assert.ok(s.has("origin.reaver.de5.net"));
});

test("invalid DENIED_HOSTS falls back to defaults", () => {
  const s = deniedHosts({ DENIED_HOSTS: "not json" });
  assert.ok(s.has("origin.reaver.de5.net"));
});
