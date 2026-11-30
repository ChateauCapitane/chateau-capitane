import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { Script } from "node:vm";
import ts from "typescript";

function loadSource(path, imports = {}) {
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    fileName: path, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const context = { exports: {}, structuredClone, FormData, TextEncoder, Number, String, JSON, Array, Set, Math, Buffer, File, Uint8Array, crypto: globalThis.crypto,
    require: (name) => { assert.ok(Object.hasOwn(imports, name), `Unexpected dependency: ${name}`); return imports[name]; } };
  new Script(outputText, { filename: path }).runInNewContext(context);
  return context.exports;
}

const menu = loadSource("src/lib/data/menu.ts");
const privateEvents = loadSource("src/lib/data/private-events.ts");
const site = loadSource("src/lib/data/site.ts");
const gallery = loadSource("src/lib/data/gallery.ts");
const sharp = createRequire(import.meta.url)("sharp");
const en = loadSource("src/lib/i18n/en.ts", {}).en;
const content = loadSource("src/lib/server/content/document.ts",
  { "@/lib/data/menu": menu, "@/lib/data/private-events": privateEvents, "@/lib/data/site": site, "@/lib/data/gallery": gallery, "@/lib/i18n/en": { en } });
const dictionary = loadSource("src/lib/i18n/dictionary.ts", { "@/lib/i18n/content-ru": { contentRu: { Soup: "Суп" } }, "@/lib/i18n/en": { en },
  "@/lib/i18n/locales": {}, "@/lib/i18n/ru": { ru: { home: { intro: "ru-intro", other: "ru-other" } } } });
const editor = loadSource("src/lib/server/content/editor.ts", { "./document": content });
const plain = (value) => JSON.parse(JSON.stringify(value));
const invalid = (change, pattern) => {
  const document = plain(content.staticDocument());
  change(document);
  assert.throws(() => content.validateDocument(document), (error) => error instanceof content.ContentError && pattern.test(error.message));
};

test("the built-in content is a valid document and renders exactly as the static data", () => {
  const rendered = plain(content.toSiteContent(content.staticDocument()));
  assert.deepEqual(rendered.menuCategories, plain(menu.getMenuCategories()));
  assert.deepEqual(rendered.packages, plain(privateEvents.getPrivateEventTiers()));
  assert.deepEqual(rendered.lunchCourses, plain(menu.getLunchSpecialCourses()));
  assert.deepEqual(rendered.hours, plain(site.site.hours));
  assert.deepEqual(rendered.menuNotes, [...menu.menuNotes]);
  assert.deepEqual(rendered.gallery, plain(gallery.getPhotoGroups()));
  assert.equal(rendered.lunchSpecialPrice, site.site.lunchSpecialPrice);
  // Prices are stored as integer cents: $2.50 oysters are 250.
  const oysters = content.staticDocument().menuCategories.flatMap((c) => c.items).find((i) => i.name === "Oysters Blue Point");
  assert.equal(oysters.priceCents, 250);
});

test("validation keeps only known fields", () => {
  const document = plain(content.staticDocument());
  document.phone = "+1 000"; document.reservationUrl = "https://evil.example"; document.packages[0].html = "<b>x</b>";
  const clean = plain(content.validateDocument(document));
  assert.equal(clean.phone, undefined);
  assert.equal(clean.reservationUrl, undefined);
  assert.equal(clean.packages[0].html, undefined);
});

test("invalid prices, schedules, text and shapes cannot be saved or published", () => {
  invalid((d) => { d.menuCategories[0].items[0].priceCents = 0; }, /between/);
  invalid((d) => { d.menuCategories[0].items[0].priceCents = 12.5; }, /between/);
  invalid((d) => { d.menuCategories[0].items[0].priceCents = "18"; }, /between/);
  invalid((d) => { d.menuCategories[0].items[0].priceCents = 1_000_001; }, /between/);
  invalid((d) => { d.packages[0].pricePerPersonCents = 7550; }, /whole dollars/);
  invalid((d) => { d.lunchSpecialPriceCents = 2550; }, /whole dollars/);
  invalid((d) => { delete d.menuCategories[0].items[0].priceCents; delete d.menuCategories[0].items[0].priceNote; }, /price or a price note/);
  invalid((d) => { d.hours.dining.days = ["Wednesday", "Friday"]; }, /consecutive/);
  invalid((d) => { d.hours.dining.days = ["Sunday", "Monday"]; }, /consecutive/);
  invalid((d) => { d.hours.dining.days = ["Funday"]; }, /unknown day/);
  invalid((d) => { d.hours.dining.days = []; }, /days needs/);
  invalid((d) => { d.hours.dining.closes = "10:00"; }, /close after/);
  invalid((d) => { d.hours.dining.opens = "24:00"; }, /times/);
  invalid((d) => { d.hours.lunchSpecial.days = ["Monday"]; }, /within dining/);
  invalid((d) => { d.hours.lunchSpecial.closes = "23:30"; }, /within dining/);
  invalid((d) => { d.lunchOptions = d.lunchOptions.slice(0, 2); }, /Lunch courses needs 3/);
  invalid((d) => { d.lunchOptions[0] = []; }, /Lunch Soup/);
  invalid((d) => { d.menuCategories[0].name = " Salads"; }, /extra spaces/);
  invalid((d) => { d.menuCategories[0].items[0].name = "Line\nbreak"; }, /line breaks/);
  invalid((d) => { d.menuCategories[0].items[0].name = "Sep arator"; }, /line breaks/);
  invalid((d) => { d.menuCategories[0].items[0].name = ""; }, /required/);
  invalid((d) => { d.menuCategories[0].items[0].name = "x".repeat(121); }, /longer than 120/);
  invalid((d) => { d.menuCategories[1].id = d.menuCategories[0].id; }, /duplicates/);
  invalid((d) => { d.packages[0].id = "Not A Slug"; }, /invalid ID/);
  invalid((d) => { d.packages[0].courses.push({ ...d.packages[0].courses[0] }); }, /duplicates/);
  invalid((d) => { d.packages[0].minGuests = 0; }, /minimum guests/);
  invalid((d) => { d.menuNotes = Array(11).fill("Note"); }, /0 to 10/);
  invalid((d) => { d.padding = "x".repeat(200_001); }, /too large/);
  // Counted in UTF-8 bytes like the database: 110,000 Cyrillic letters are 220,000 bytes.
  invalid((d) => { d.padding = "ж".repeat(110_000); }, /too large/);
  assert.throws(() => content.validateDocument(null), content.ContentError);
  assert.throws(() => content.validateDocument([]), content.ContentError);
});

test("editor: dollars parse exactly to cents", () => {
  assert.deepEqual(["18", "2.5", "2.50", "$ 14", "0.07", ""].map((v) => editor.parseDollars(v, "x")), [1800, 250, 250, 1400, 7, undefined]);
  for (const bad of ["1,000", "2.505", "-3", "abc", "123456"]) assert.throws(() => editor.parseDollars(bad, "x"), content.ContentError);
  assert.deepEqual([1800, 250, 7, undefined].map(editor.formatDollars), ["18", "2.50", "0.07", ""]);
});

// ---- Gallery photos (B10) ----
const mediaId = "0f8fad5b-d9cb-469f-a165-70867728950e";
const uploaded = (extra = {}) => ({ id: "p-1", alt: "A table", aspect: "aspect-3/2", media: mediaId, sourceDate: "2026-03-02", ...extra });

test("gallery: older versions without one show the built-in gallery; entries are validated", () => {
  const document = plain(content.staticDocument());
  delete document.gallery;
  assert.deepEqual(plain(content.validateDocument(document).gallery), plain(gallery.getPhotoGroups()));
  const withPhoto = (photo) => { const d = plain(content.staticDocument()); d.gallery[0].photos.push(photo); return d; };
  const ok = content.validateDocument(withPhoto(uploaded({ sourceUrl: "https://example.com/p/1", junk: 1 }))).gallery[0].photos.at(-1);
  assert.deepEqual(plain(ok), { id: "p-1", alt: "A table", aspect: "aspect-3/2", media: mediaId, sourceDate: "2026-03-02", sourceUrl: "https://example.com/p/1" });
  const rendered = content.toSiteContent(content.validateDocument(withPhoto(uploaded()))).gallery[0].photos.at(-1);
  assert.equal(rendered.src, `/media/${mediaId}`);
  for (const [bad, pattern] of [
    [uploaded({ aspect: "aspect-9/1" }), /unknown shape/], [uploaded({ media: "../x" }), /invalid picture/],
    [uploaded({ sourceDate: undefined }), /must be a date/], [uploaded({ sourceDate: "2025-12-31" }), /2026 or later/],
    [uploaded({ sourceDate: "2026-02-30" }), /must be a date/], [uploaded({ sourceDate: "2099-01-01" }), /future/],
    [uploaded({ sourceUrl: "http://example.com" }), /https/], [uploaded({ src: "/photos/a.jpg" }), /two pictures/],
    [{ id: "p-2", alt: "x", aspect: "aspect-3/2", src: "//evil.example/a.jpg" }, /invalid picture/],
    [{ id: "p-2", alt: "x", aspect: "aspect-3/2", src: "/photos/../secret" }, /invalid picture/],
    [uploaded({ alt: "" }), /required/], [uploaded({ id: "bad id" }), /invalid ID/], [uploaded({ id: "dining-room-full" }), /duplicates/],
  ]) assert.throws(() => content.validateDocument(withPhoto(bad)), (e) => e instanceof content.ContentError && pattern.test(e.message), JSON.stringify(bad));
});

// ---- Editable site copy (ADR-0009 step 2) ----
test("copy: valid overrides are accepted and passed to the page content; staticDocument has none", () => {
  assert.equal(content.staticDocument().copy, undefined);
  assert.equal(content.staticDocument().contentRu, undefined);
  const document = plain(content.staticDocument());
  document.copy = { en: { "home.intro": "Welcome." }, ru: { "home.intro": "Добро пожаловать." } };
  document.contentRu = { "New dish": "Новое блюдо" };
  const clean = content.validateDocument(document);
  assert.deepEqual(plain(clean.copy), document.copy);
  assert.deepEqual(plain(content.toSiteContent(clean).contentRu), document.contentRu);
});

test("copy: fixed keys, lunch rules, unknown paths, non-strings and long texts are rejected", () => {
  const bad = (copy, pattern) => invalid((d) => { d.copy = copy; }, pattern);
  for (const path of ["nav.home", "cta.book", "meta.homeTitle", "schema.lunchOffer", "privacy.title", "htmlLang", "aria.main", "header.call",
    "home.lunch.note", "home.lunch.titleBefore", "menu.lunchNote",
    // Link and button labels (ADR-0009)
    "testimonials.writeReview", "testimonials.tellUs", "home.lunch.fullMenu", "contact.faqPartiesLink", "info.getDirections", "skipToContent"]) bad({ en: { [path]: "x" } }, /not editable/);
  // The fixed lunch course names cannot be given a Russian wording.
  for (const key of ["Soup", "Salad", "Entrée"]) invalid((d) => { d.contentRu = { [key]: "Х" }; }, /fixed lunch course/);
  for (const path of ["home.nope", "home", "home.intro.x", "constructor", "__proto__.x", "home.lunch.andMore", "footer.copyright", "", "home.signature.dishes.0", "home.signature.dishes.3.name", "home.signature.dishes.99.name", "home.signature.dishes.0.photo", "home.signature.dishes.0.nope", "home.signature.dishes.2.name.x", "home.signature.dishes.-1", "home.signature.dishes.01", "home.signature.dishes.length"]) bad({ en: { [path]: "x" } }, /not editable|invalid/);
  // Lists are entered by an index inside them and objects by key, down to a text; picture and link keys are never text.
  const dish = plain(content.staticDocument()); dish.copy = { en: { "home.signature.dishes.2.name": "Salmon" } };
  assert.equal(content.validateDocument(dish).copy.en["home.signature.dishes.2.name"], "Salmon");
  // Indexes of two or more digits work on a longer list (a fixture: en.ts has no list that long).
  const long = loadSource("src/lib/server/content/document.ts", { "@/lib/data/menu": menu, "@/lib/data/private-events": privateEvents,
    "@/lib/data/site": site, "@/lib/data/gallery": gallery, "@/lib/i18n/en": { en: { ...en, tips: Array.from({ length: 12 }, (_, i) => `tip ${i}`) } } });
  const tip = (path) => { const d = plain(long.staticDocument()); d.copy = { en: { [path]: "x" } }; return d; };
  for (const path of ["tips.9", "tips.10", "tips.11"]) assert.equal(long.validateDocument(tip(path)).copy.en[path], "x");
  for (const path of ["tips.12", "tips.d", "tips.1d"]) assert.throws(() => long.validateDocument(tip(path)), /not editable/);
  bad({ en: { "home.intro": 5 } }, /required/);
  bad({ en: { "home.intro": " x" } }, /extra spaces/);
  bad({ en: { "home.intro": "x".repeat(1001) } }, /longer than 1000/);
  bad({ fr: {} }, /not valid/);
  bad({ en: [] }, /not valid/);
  invalid((d) => { d.contentRu = { Dish: "" }; }, /required/);
  invalid((d) => { d.contentRu = { ["x".repeat(401)]: "y" }; }, /invalid English key/);
});

test("copy: withOverrides changes only the given keys; Russian falls back to built-in", () => {
  const base = { home: { intro: "a", other: "b", fn: () => 1 }, footer: { hours: "h" } };
  const merged = dictionary.withOverrides(base, { "home.intro": "A", "home.fn": "no", "nope.x": "no", "home.intro.deep": "no", "footer.hours": "H" });
  assert.deepEqual([merged.home.intro, merged.home.other, merged.footer.hours], ["A", "b", "H"]);
  assert.equal(typeof merged.home.fn, "function");
  assert.equal(base.home.intro, "a");
  const listed = { home: { dishes: ["x", "y", "z"], mixed: ["x", { a: 1, note: "n" }] } };
  const edited = dictionary.withOverrides(listed, { "home.dishes.1": "Y", "home.dishes.5": "no", "home.mixed.1.note": "N", "home.mixed.1.a": "no" });
  assert.deepEqual([...edited.home.dishes], ["x", "Y", "z"]);
  assert.deepEqual(plain(edited.home.mixed), ["x", { a: 1, note: "N" }]);
  assert.equal(listed.home.mixed[1].note, "n");
  assert.equal(listed.home.dishes[1], "y");
  assert.equal(dictionary.withOverrides(base, undefined).home.intro, "a");
  const translate = dictionary.makeTranslate("ru", { "New dish": "Новое блюдо", Soup: "Борщ" });
  assert.deepEqual(["New dish", "Soup", "Unknown"].map(translate), ["Новое блюдо", "Борщ", "Unknown"]);
  assert.equal(dictionary.makeTranslate("ru", {})("Soup"), "Суп");
  assert.equal(dictionary.makeTranslate("ru")("Missing"), "Missing");
  assert.equal(dictionary.makeTranslate("en", { Soup: "x" })("Soup"), "Soup");
});

const media = loadSource("src/lib/server/content/media.ts", {
  "server-only": {}, sharp: { default: sharp }, "../inquiries/persistence": {}, "@/lib/data/gallery": gallery, "./document": content,
});
const picture = (width, height, format = "jpeg") => sharp({ create: { width, height, channels: 3, background: "#884400" } })[format]().toBuffer();

test("photo upload: real images are re-encoded as small WebP; disguised, tiny or odd files are refused", async () => {
  const wide = await media.processPhoto(await picture(3000, 2000));
  assert.deepEqual([wide.width, wide.height, wide.aspect], [2000, 1333, "aspect-3/2"]);
  assert.equal((await sharp(wide.data).metadata()).format, "webp");
  assert.equal((await media.processPhoto(await picture(900, 1200, "png"))).aspect, "aspect-3/4");
  assert.equal((await media.processPhoto(await picture(1000, 1000))).aspect, "aspect-square");
  // Camera rotation is applied and no metadata (location, camera) survives re-encoding.
  const rotated = await sharp(await picture(1200, 800)).withMetadata({ orientation: 6, exif: { IFD0: { Make: "SecretCam" } } }).toBuffer();
  assert.equal((await sharp(rotated).metadata()).orientation, 6);
  const turned = await media.processPhoto(rotated);
  assert.deepEqual([turned.width, turned.height], [800, 1200]);
  assert.equal((await sharp(turned.data).metadata()).exif, undefined);
  const refused = async (bytes, pattern) => assert.rejects(media.processPhoto(bytes),
    (e) => e instanceof content.ContentError && pattern.test(e.message));
  await refused(Buffer.from("<script>alert(1)</script>"), /could not be read/);
  await refused(Buffer.from("GIF89a" + "\0".repeat(40)), /could not be read/);
  await refused(await picture(1000, 1000, "gif"), /JPEG, PNG or WebP/);
  await refused(Buffer.concat([await picture(1000, 1000), Buffer.alloc(4 * 1024 * 1024)]), /larger than 3.5 MB/);
  await refused(await picture(300, 300), /too small/);
  await refused(await picture(3000, 600), /too narrow or too wide/);
  await refused(new Uint8Array(), /Choose a photo/);
  assert.equal(media.isMediaId(mediaId), true);
  assert.equal(media.isMediaId(mediaId + "/../x"), false);
});
