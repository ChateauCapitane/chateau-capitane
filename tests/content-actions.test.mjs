import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Script } from "node:vm";
import ts from "typescript";

function loadSource(path, imports) {
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    fileName: path, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const context = { exports: {}, TextEncoder, FormData, File, Number, JSON, Promise, Object, Uint8Array,
    require: (name) => { assert.ok(Object.hasOwn(imports, name), `Unexpected dependency: ${name}`); return imports[name]; } };
  new Script(outputText, { filename: path }).runInNewContext(context);
  return context.exports;
}

const { en } = loadSource("src/lib/i18n/en.ts", {});
const { ru } = loadSource("src/lib/i18n/ru.ts", {});
class ContentError extends Error {}
const document = { ok: true };
const setup = ({ staff = true, saved = "saved", validate = (d) => d, draftId = 7, published = "published", draft = true, readBack = document, revision = null } = {}) => {
  const calls = [], published_ = [], tags = [];
  const exports = loadSource("src/app/[lang]/(staff)/admin/content/actions.ts", {
    "next/cache": { updateTag: (t) => tags.push(t) }, "next/headers": { headers: async () => ({}) },
    "next/navigation": { redirect(to) { throw Object.assign(new Error("redirect"), { to }); } },
    "@/lib/i18n/dictionary": { getDictionary: (locale) => locale === "ru" ? ru : en },
    "@/lib/server/auth/session": { staffPrefix: async () => "", requireStaff: async () => { if (!staff) throw new Error("not staff"); return { userId: "u" }; } },
    "@/lib/server/content/content": {
      CONTENT_TAG: "c", getContentState: async () => ({ draft: draft ? { id: draftId, document: readBack } : null }), getRevision: async () => revision,
      publishRevision: async (...args) => { published_.push(args); return published; },
      saveDraft: async (...args) => { calls.push(args); return saved; },
    },
    "@/lib/server/content/document": { ContentError, MAX_DOCUMENT_BYTES: 200_000, photoDate: (v) => { if (v !== "2026-03-02") throw new ContentError("The date taken must be a date."); return v; },
      photoUrl: (v) => v, validateDocument: (d) => validate(d) },
    "@/lib/server/content/media": { NotAPhotoError: class extends ContentError {}, processPhoto: async () => ({ aspect: "aspect-3/2" }), addMedia: async () => "m-1" },
    "@/lib/server/inquiries/persistence": { getPersistenceConfiguration: () => ({}) },
    "@/lib/server/security/record": { liveSecurity: { event: async () => {} } },
  });
  return { exports, calls, published: published_, tags };
};

test("saveDocument needs staff, respects the size cap and validation, and maps stale", async () => {
  await assert.rejects(setup({ staff: false }).exports.saveDocument(1, document), /not staff/);
  const big = setup();
  assert.deepEqual({ ...await big.exports.saveDocument(1, { x: "x".repeat(200_001) }) }, { error: "The content is too large." });
  assert.equal(big.calls.length + big.published.length, 0);
  const bad = setup({ validate: () => { throw new ContentError("Price is wrong."); } });
  assert.deepEqual({ ...await bad.exports.saveDocument(1, document) }, { error: "Price is wrong." });
  assert.equal(bad.calls.length + bad.published.length, 0);
  const stale = setup({ saved: "stale" });
  assert.match((await stale.exports.saveDocument(1, document)).error, /Someone else saved/);
  assert.equal(stale.published.length, 0);
  const down = setup({ saved: "unavailable" });
  assert.match((await down.exports.saveDocument(1, document)).error, /could not be saved/);
  assert.equal(down.published.length, 0);
  const ok = setup();
  assert.deepEqual({ ...await ok.exports.saveDocument(3, document) }, { ok: true, base: 7 });
  assert.equal(ok.calls[0][2], 3);
  assert.equal(ok.published[0][2], 7);
  assert.deepEqual(ok.tags, ["c"]);
  // Saved but not published: the error carries the draft id so a retry has the right base.
  // Someone else saved in the gap: the read-back differs, so nothing is published. Key order alone is not a difference.
  const other = setup({ readBack: { somebody: "else" } });
  assert.match((await other.exports.saveDocument(3, document)).error, /Someone else saved/);
  assert.equal(other.published.length, 0);
  const reordered = setup({ readBack: { b: 2, a: { d: 4, c: 3 } } });
  assert.equal((await reordered.exports.saveDocument(3, { a: { c: 3, d: 4 }, b: 2 })).ok, true);
  assert.equal(reordered.published.length, 1);
  const failed = setup({ published: "not_found" });
  assert.deepEqual({ ...await failed.exports.saveDocument(3, document) }, { error: "Your changes were saved as a draft but not published. Please try Save and update again.", draft: 7 });
  assert.deepEqual(failed.tags, []);
  assert.match((await setup({ draft: false }).exports.saveDocument(3, document)).error, /not published/);
});

test("publishing a revision that is not the draft makes the draft match what is live", async () => {
  const older = { id: 3, document: { v: 3 } };
  const undo = setup({ draftId: 4, revision: older });
  const form = new FormData();
  form.set("revision", "3");
  await assert.rejects(undo.exports.publish(form), (error) => error.to === "/admin/content?notice=published");
  assert.equal(undo.published[0][2], 3);
  // The editor loads the draft: it is now a new draft holding the live document, built on the old draft (base 4).
  assert.deepEqual(undo.calls.map(([, , base, doc]) => [base, { ...doc }]).map(([base, doc]) => ({ base, doc })), [{ base: 4, doc: { v: 3 } }]);
  // Publishing the draft itself leaves the draft alone; with no draft at all the new one has no base.
  const same = setup({ draftId: 3, revision: older });
  await assert.rejects(same.exports.publish(form));
  assert.equal(same.calls.length, 0);
  // A failed draft sync still refreshes the site and says so; an unreachable state does too.
  for (const options of [{ saved: "stale" }, { saved: "unavailable" }]) {
    const failed = setup({ draftId: 4, revision: older, ...options });
    await assert.rejects(failed.exports.publish(form), (error) => error.to === "/admin/content?notice=published-draft-stale");
    assert.deepEqual(failed.tags, ["c"]);
  }
  assert.deepEqual(undo.tags, ["c"]);
  const none = setup({ draft: false, revision: older });
  await assert.rejects(none.exports.publish(form));
  assert.equal(none.calls[0][2], null);
});

test("uploadPhoto needs staff, a file and a date", async () => {
  const photo = (date) => { const f = new FormData(); f.set("file", new File(["x"], "a.jpg")); if (date) f.set("date", date); return f; };
  await assert.rejects(setup({ staff: false }).exports.uploadPhoto(photo("2026-03-02")), /not staff/);
  assert.match((await setup().exports.uploadPhoto(photo())).error, /date taken/);
  assert.match((await setup().exports.uploadPhoto(new FormData())).error, /Choose a photo/);
  assert.deepEqual({ ...await setup().exports.uploadPhoto(photo("2026-03-02")) }, { ok: true, media: "m-1", aspect: "aspect-3/2", date: "2026-03-02", url: undefined });
});
