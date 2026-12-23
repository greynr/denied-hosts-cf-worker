import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_DENIED_HOSTS, deniedHosts, normalizeHost } from "../src/index.ts";

test("normalizeHost handles case, whitespace and trailing dot", () => {
  assert.equal(normalizeHost(" Fallback.Reaver.de5.net. "), "fallback.reaver.de5.net");
});

test("defaults are denied, including trailing-dot form", () => {
  const s = deniedHosts({});
  assert.ok(s.has("fallback.grey.loc.cc"));
  assert.ok(s.has(normalizeHost("fallback.cookie.kz.ci.")));
  assert.ok(!s.has("example.com"));
});

test("DENIED_HOSTS extends defaults", () => {
  const s = deniedHosts({ DENIED_HOSTS: '["Blocked.Example.com"]' });
  assert.ok(s.has("blocked.example.com"));
  assert.ok(s.has("fallback.reaver.de5.net"));
});

test("invalid DENIED_HOSTS falls back to defaults", () => {
  const s = deniedHosts({ DENIED_HOSTS: "not json" });
  assert.ok(s.has("fallback.reaver.de5.net"));
});

test("DENIED_HOSTS may be an array, and bad entries are skipped", () => {
  const s = deniedHosts({ DENIED_HOSTS: ["Good.example.com", "https://bad.example.com", "port.example.com:443"] });
  assert.ok(s.has("good.example.com"));
  assert.ok(!s.has("https://bad.example.com"));
  assert.ok(!s.has("port.example.com:443"));
});

test("one non-string entry does not discard the others", () => {
  const s = deniedHosts({ DENIED_HOSTS: '["kept.example.com", 5]' });
  assert.ok(s.has("kept.example.com"));
});

test("built-in list is in A-Z order", () => {
  assert.deepEqual([...DEFAULT_DENIED_HOSTS], [...DEFAULT_DENIED_HOSTS].sort());
});
