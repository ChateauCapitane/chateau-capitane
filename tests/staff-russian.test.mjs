import assert from "node:assert/strict";
import crypto from "node:crypto";
import { readFileSync } from "node:fs";
import net from "node:net";
import { test } from "node:test";
import { Script } from "node:vm";
import ts from "typescript";

// ADR-0009 step 3: the staff area in Russian. Proxy host rules for /ru/admin are in security-audit.test.mjs.
function load(path, imports = {}, globals = {}) {
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    fileName: path, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const context = { exports: {}, URL, TextDecoder, AbortController, Response, Buffer, setTimeout, clearTimeout, Object, Number, String, ...globals,
    require: (name) => { assert.ok(Object.hasOwn(imports, name), `Unexpected dependency: ${name}`); return imports[name]; } };
  new Script(outputText, { filename: path }).runInNewContext(context);
  return context.exports;
}
const persistence = load("src/lib/server/inquiries/persistence.ts", { "server-only": {} });
const abuse = load("src/lib/server/inquiries/abuse-limit.ts", { "server-only": {}, "node:crypto": crypto, "node:net": net, "./persistence": persistence });
const auth = load("src/lib/server/auth/staff-auth.ts", { "server-only": {}, "node:crypto": crypto, "../inquiries/abuse-limit": abuse, "../inquiries/persistence": persistence }, { process: { env: {} } });
const plain = (v) => JSON.parse(JSON.stringify(v));
const { en } = load("src/lib/i18n/en.ts");
const { ru } = load("src/lib/i18n/ru.ts");

test("return addresses and the language prefix: /admin and /ru/admin only", () => {
  assert.equal(auth.safeAdminPath("/ru/admin/content"), "/ru/admin/content");
  assert.equal(auth.safeAdminPath("/ru/admin"), "/ru/admin");
  for (const bad of ["/ru", "/ru/menu", "/en/admin", "/ru/ru/admin", "/ru/admin/../x", "//ru/admin", "/ru/administrator"]) {
    assert.equal(auth.safeAdminPath(bad), "/admin", bad);
  }
  assert.equal(auth.adminPrefix("/ru/admin/login"), "/ru");
  assert.equal(auth.adminPrefix("/ru/admin"), "/ru");
  for (const other of ["/admin", "/ru/administrator", "/ru/menu", "", null, undefined]) assert.equal(auth.adminPrefix(other), "", String(other));
});

test("password messages follow the language passed in", () => {
  const text = { short: (n) => `мало ${n}`, long: "длинно", mismatch: "не совпадают" };
  assert.equal(auth.passwordProblem("short", "short", text), "мало 12");
  assert.equal(auth.passwordProblem("long enough pass", "long enough pasS", text), "не совпадают");
  assert.match(auth.passwordProblem("short", "short"), /at least 12/);
});

// --- session cookies ---
function session(env = {}) {
  const jar = new Map(), deleted = [];
  const redirects = [];
  const mod = load("src/lib/server/auth/session.ts", {
    "server-only": {},
    "next/headers": { cookies: async () => ({
      set: (name, value, options) => jar.set(name, { value, ...options }),
      delete: (arg) => deleted.push(arg),
      get: (name) => jar.has(name) ? { value: jar.get(name).value } : undefined }),
      headers: async () => new Headers({ host: "x.test", referer: "https://x.test/ru/admin/content" }) },
    "next/navigation": { notFound: () => { throw new Error("notFound"); }, redirect: (to) => { redirects.push(to); throw new Error("redirect"); } },
    "../inquiries/persistence": { getPersistenceConfiguration: () => ({}) },
    "./staff-auth": { ...auth, refreshSession: async () => ({}), resolveStaff: async () => ({ kind: "invalid" }), signOut: async () => {} },
  }, { process: { env } });
  return { mod, jar, deleted, redirects };
}

test("the session is stored for /admin and for /ru/admin only, never wider", async () => {
  const { mod, jar, deleted } = session({ NODE_ENV: "production" });
  await mod.saveSession({ accessToken: "a", refreshToken: "r", expiresIn: 3600 });
  const paths = Object.fromEntries([...jar].map(([name, c]) => [name, c.path]));
  assert.deepEqual(plain(paths), { cc_staff_access: "/admin", cc_staff_refresh: "/admin", cc_staff_access_ru: "/ru/admin", cc_staff_refresh_ru: "/ru/admin" });
  for (const cookie of jar.values()) { assert.equal(cookie.httpOnly, true); assert.equal(cookie.secure, true); assert.equal("domain" in cookie, false); }
  assert.deepEqual(plain(await mod.readTokens()), { accessToken: "a", refreshToken: "r" });
  await mod.clearSession();
  assert.deepEqual(deleted.map((d) => `${d.name}@${d.path}`).sort(),
    ["cc_staff_access@/admin", "cc_staff_access_ru@/ru/admin", "cc_staff_refresh@/admin", "cc_staff_refresh_ru@/ru/admin"]);
});

test("a browser on /ru/admin sends only the Russian pair, and it still signs in", async () => {
  const { mod, jar } = session();
  jar.set("cc_staff_access_ru", { value: "ra" });
  jar.set("cc_staff_refresh_ru", { value: "rr" });
  assert.deepEqual(plain(await mod.readTokens()), { accessToken: "ra", refreshToken: "rr" });
});

test("requireStaff redirects stay in the language of returnTo; staffPrefix reads the Referer", async () => {
  const ru = session();
  await assert.rejects(ru.mod.requireStaff("/ru/admin/content"));
  assert.deepEqual(ru.redirects, ["/ru/admin/login"]);
  const refreshing = session();
  refreshing.jar.set("cc_staff_refresh", { value: "r" });
  await assert.rejects(refreshing.mod.requireStaff("/ru/admin/security"));
  assert.deepEqual(refreshing.redirects, ["/ru/admin/refresh?next=%2Fru%2Fadmin%2Fsecurity"]);
  const en = session();
  await assert.rejects(en.mod.requireStaff("/admin/content"));
  assert.deepEqual(en.redirects, ["/admin/login"]);
  assert.equal(await en.mod.staffPrefix(), "/ru");
});

test("refresh route: /ru/admin/refresh redirects to Russian pages, /admin/refresh to English", async () => {
  const run = async (path, tokens = {}) => {
    const to = [];
    const route = load("src/app/[lang]/(staff)/admin/refresh/route.ts", {
      "next/navigation": { redirect: (url) => { to.push(url); throw new Error("redirect"); }, notFound: () => { throw new Error("notFound"); } },
      "@/lib/server/auth/session": { clearSession: async () => {}, endSession: async () => {}, readTokens: async () => tokens, saveSession: async () => {} },
      "@/lib/server/auth/staff-auth": { ...auth, refreshSession: async () => ({ kind: "invalid" }) },
      "@/lib/server/inquiries/persistence": { getPersistenceConfiguration: () => ({}) },
    });
    await route.GET(new Request(`http://x.test${path}`, { headers: { host: "x.test" } })).catch(() => {});
    return to;
  };
  assert.deepEqual(await run("/ru/admin/refresh?end=1"), ["/ru/admin/login?reason=signed-out"]);
  assert.deepEqual(await run("/admin/refresh?end=1"), ["/admin/login?reason=signed-out"]);
  assert.deepEqual(await run("/ru/admin/refresh?next=/ru/admin", {}), ["/ru/admin/login"]);
});

// --- strings ---
function keys(value, prefix = "") {
  if (value === null || typeof value !== "object") return [prefix];
  return Object.entries(value).flatMap(([key, item]) => keys(item, `${prefix}.${key}`));
}

test("English and Russian have the same admin keys, and the Russian staff text has no em dash", () => {
  assert.ok(en.admin && ru.admin);
  assert.deepEqual(keys(ru.admin), keys(en.admin));
  const text = [];
  const walk = (value) => { if (typeof value === "string") text.push(value); else if (value && typeof value === "object") Object.values(value).forEach(walk); };
  walk(ru.admin);
  assert.ok(text.length > 100);
  for (const line of text) assert.ok(!line.includes("—"), line);
  // Functions are part of the contract too: same arity.
  assert.equal(ru.admin.auth.tooMany.length, en.admin.auth.tooMany.length);
  assert.match(ru.admin.auth.tooMany(1), /1 минуту/);
  assert.match(ru.admin.auth.tooMany(3), /3 минуты/);
  assert.match(ru.admin.auth.tooMany(11), /11 минут/);
  assert.match(ru.admin.auth.tooMany(21), /21 минуту/);
});

test("the staff CSP and no-store headers cover /admin and /ru/admin", async () => {
  const src = readFileSync("next.config.ts", "utf8");
  const { outputText } = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const context = { exports: {}, process: { env: {} }, Object, require: () => ({}) };
  new Script(outputText).runInNewContext(context);
  const rules = await context.exports.default.headers();
  for (const path of ["/admin", "/ru/admin"]) {
    const rule = rules.find((r) => r.source === `${path}/:path*`);
    assert.ok(rule, path);
    const keys = rule.headers.map((h) => h.key);
    assert.ok(keys.includes("Content-Security-Policy") && keys.includes("Cache-Control"), path);
    assert.equal(rule.headers.find((h) => h.key === "Cache-Control").value, "private, no-store");
  }
});

test("staff times follow the page language, still New York time", async () => {
  const { formatTime } = load("src/lib/server/format-time.ts", {});
  const iso = "2026-11-28T03:30:00Z"; // 22:30 on 27 November in New York
  assert.match(formatTime(iso), /Nov 27, 2026/);
  assert.match(formatTime(iso, "en"), /10:30/);
  assert.match(formatTime(iso, "ru"), /27/);
  assert.match(formatTime(iso, "ru"), /22:30/);
  assert.doesNotMatch(formatTime(iso, "ru"), /Nov/);
});

test("the admin group is fixed copy: staff cannot override it from the content document", () => {
  assert.match(readFileSync("src/lib/server/content/document.ts", "utf8"), /FIXED_COPY = \[[^\]]*"admin"/);
});
