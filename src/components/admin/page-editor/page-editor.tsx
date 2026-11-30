"use client";

import { useEffect, useRef, useState, useTransition, type SyntheticEvent, type KeyboardEvent, type MouseEvent } from "react";
import { saveDocument, uploadPhoto } from "@/app/[lang]/(staff)/admin/content/actions";
import { PhotoFileInput } from "@/components/admin/photo-file-input";
import { AboutBody } from "@/components/about/about-body";
import { fieldLabel, inputsFor, type Input, type PageCopy } from "@/components/admin/page-editor/fields";
import { ContactBody } from "@/components/contact/contact-body";
import { GalleryBody } from "@/components/gallery/gallery-body";
import { HomeBody } from "@/components/home/home-body";
import { FooterBody } from "@/components/layout/footer-body";
import { HeaderBody } from "@/components/layout/header-body";
import { MenuBody } from "@/components/menu/menu-body";
import { PrivateEventsBody } from "@/components/private-events/private-events-body";
import { TestimonialsBody } from "@/components/testimonials/testimonials-body";
import { fieldClasses, labelClasses, smallButtonClasses, smallPrimaryButtonClasses } from "@/components/ui/styles";
import { getDictionary, makeTranslate, translateContent, withOverrides } from "@/lib/i18n/dictionary";
import type { Dictionary } from "@/lib/i18n/en";
import type { Locale } from "@/lib/i18n/locales";
import { EARLIEST_PHOTO_DATE, toSiteContent, WEEKDAYS, type ContentDocument, type GalleryPhoto, type SiteContent } from "@/lib/server/content/document";

export type EditablePage = "home" | "menu" | "events" | "gallery" | "about" | "contact" | "testimonials";
type Node = Record<string, unknown>;
type Open =
  | { mode: "fields"; path: string; inputs: Input[]; snapshot: ContentDocument; anchor?: Element }
  | { mode: "upload"; path: string; list?: string; photo?: string };
/** The editor's own words in the staff language (admin.editor); plain strings, so they can reach the browser. */
export type EditorText = Dictionary["admin"]["editor"];

// Paths into ContentDocument: dot-separated keys and list indexes, e.g. "menuCategories.2.items.5.name".
const getAt = (root: unknown, path: string): unknown =>
  path ? path.split(".").reduce<unknown>((node, key) => (node as Node | undefined)?.[key], root) : root;

/** A changed copy: `edit` gets the parent object or list and the last key of `path`. */
function change(document: ContentDocument, path: string, edit: (parent: Node & unknown[], key: string) => void): ContentDocument {
  const next = structuredClone(document);
  const keys = path.split(".");
  const last = keys.pop()!;
  edit(getAt(next, keys.join(".")) as Node & unknown[], last);
  return next;
}
const setAt = (document: ContentDocument, path: string, value: unknown) =>
  change(document, path, (parent, key) => { if (value === undefined) delete parent[key]; else parent[key] = value; });

/** What a field shows in `lang`. `copy.<key>` is site text: the staff edit, else the built-in text. In Russian, menu,
 * banquet and gallery text is its translation (staff-typed, else content-ru.ts, else the English). */
function readAt(document: ContentDocument, path: string, lang: Locale): unknown {
  if (path.startsWith("copy.")) {
    const key = path.slice(5);
    return document.copy?.[lang]?.[key] ?? getAt(getDictionary(lang), key);
  }
  const value = getAt(document, path);
  return lang === "ru" && typeof value === "string" ? makeTranslate("ru", document.contentRu)(value) : value;
}

/** Stores a field typed in `lang`. Only texts that differ from the built-in ones are kept, so an edit put back
 * to the original text leaves nothing behind. Russian menu text is stored against the English it translates. */
function writeAt(document: ContentDocument, path: string, value: unknown, lang: Locale): ContentDocument {
  const keep = (texts: Record<string, string> | undefined, key: string, builtIn: unknown) => {
    const next = { ...texts };
    if (value === undefined || value === builtIn) delete next[key]; else next[key] = String(value);
    return next;
  };
  if (path.startsWith("copy.")) {
    const key = path.slice(5);
    return { ...document, copy: { ...document.copy, [lang]: keep(document.copy?.[lang], key, getAt(getDictionary(lang), key)) } };
  }
  if (lang === "en") return setAt(document, path, value);
  const english = getAt(document, path);
  if (typeof english !== "string") return document;
  return { ...document, contentRu: keep(document.contentRu, english, translateContent("ru", english)) };
}

/** The boxes a click opens. The Russian view edits only texts that exist in English (no prices, hours or photos). */
function inputsIn(document: ContentDocument, path: string, lang: Locale): Input[] {
  const inputs = inputsFor(path);
  return lang === "en" ? inputs
    : inputs.filter((input) => input.kind === "text" && (input.path.startsWith("copy.") || typeof getAt(document, input.path) === "string"));
}

/** The list entry a path sits in (a dish, a section, a photo), for move and delete; none for hours or prices. */
function entryOf(path: string) {
  const m = path.match(/^(.*\.\d+)(?:\.[A-Za-z]+)?$/);
  if (!m) return undefined;
  const keys = m[1].split(".");
  const list = keys.slice(0, -1).join(".");
  const parent = keys.at(-2)!;
  const nouns: Record<string, keyof EditorText["remove"]> = { menuCategories: "section", items: "dish", menuNotes: "policy",
    packages: "package", courses: "course", gallery: "section", photos: "photo" };
  const noun = /^\d+$/.test(parent) ? "option" : nouns[parent] ?? "entry";
  return { path: m[1], list, index: Number(keys.at(-1)), noun, min: /(menuNotes|photos)$/.test(list) ? 0 : 1 };
}

const newId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;

/** What "Add" appends to each list, and which text box opens for it. Placeholder texts only: no price is
 * filled in, so a new dish or package cannot be saved until staff enter its real price. */
function template(list: string): { value: unknown; focus: string } | undefined {
  if (list === "menuCategories") return { value: { id: newId("section"), name: "New section", items: [{ name: "New dish" }] }, focus: "name" };
  if (/^menuCategories\.\d+\.items$/.test(list)) return { value: { name: "New dish" }, focus: "name" };
  if (list === "menuNotes") return { value: "New dining policy", focus: "" };
  if (/^lunchOptions\.\d$/.test(list)) return { value: "New option", focus: "" };
  if (list === "packages") {
    return { value: { id: newId("package"), name: "New package", pricePerPersonCents: 0, summary: "Summary",
      courses: [{ label: "New course", items: ["New dish"] }] }, focus: "name" };
  }
  if (/^packages\.\d+\.courses$/.test(list)) return { value: { label: "New course", items: ["New dish"] }, focus: "label" };
  if (/^packages\.\d+\.courses\.\d+\.items$/.test(list)) return { value: "New dish", focus: "" };
  if (list === "gallery") return { value: { id: newId("gallery"), name: "New section", photos: [] }, focus: "name" };
  return undefined;
}

function defaultValue(value: unknown, input: Input): string {
  if (value === undefined) return "";
  if (input.kind === "cents" || input.kind === "wholeCents") return String((value as number) / 100);
  return String(value);
}

/** Reads one input's value from the form; `undefined` deletes an optional field, `null` means "not a value yet". */
function readValue(form: FormData, input: Input): unknown {
  const raw = (name: string) => String(form.get(name) ?? "");
  if (input.kind === "hours") {
    const from = Number(raw(`${input.path}.from`)), to = Number(raw(`${input.path}.to`));
    return to < from ? null : { days: WEEKDAYS.slice(from, to + 1), opens: raw(`${input.path}.opens`), closes: raw(`${input.path}.closes`) };
  }
  // Long texts are typed in a text area; site text is one paragraph, so line breaks become spaces.
  const value = raw(input.path).replace(/\s*\n\s*/g, " ").trim();
  if (!value) return input.optional ? undefined : input.kind === "text" ? "" : null;
  if (input.kind === "text") return value;
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return input.kind === "count" ? Math.trunc(number) : Math.round(number * 100);
}

function InputField({ input, value, text: t }: { input: Input; value: unknown; text: EditorText }) {
  const id = `edit-${input.path}`;
  if (input.kind === "hours") {
    const hours = value as ContentDocument["hours"]["dining"];
    const day = (name: string, label: string, value: number) => (
      <label className={labelClasses}>{label}
        <select name={`${input.path}.${name}`} defaultValue={value} className={fieldClasses}>
          {WEEKDAYS.map((weekday, index) => <option key={weekday} value={index}>{t.weekdays[index]}</option>)}
        </select>
      </label>
    );
    const time = (name: "opens" | "closes", label: string) => (
      <label className={labelClasses}>{label}
        <input type="time" required name={`${input.path}.${name}`} defaultValue={hours[name]} className={fieldClasses} />
      </label>
    );
    return (
      <fieldset className="grid grid-cols-2 gap-4">
        <legend className="mb-3 font-serif text-xl text-ivory">{t.labels[input.label]}</legend>
        {day("from", t.firstDay, WEEKDAYS.indexOf(hours.days[0]))}
        {day("to", t.lastDay, WEEKDAYS.indexOf(hours.days.at(-1)!))}
        {time("opens", t.opens)}
        {time("closes", t.closes)}
      </fieldset>
    );
  }
  const number = input.kind !== "text";
  const text = defaultValue(value, input);
  const label = <label htmlFor={id} className={labelClasses}>{t.labels[input.label]}{input.optional ? ` ${t.optional}` : ""}</label>;
  if (!number && text.length > 60) {
    return (
      <div>
        {label}
        <textarea id={id} name={input.path} required={!input.optional} defaultValue={text} rows={Math.min(8, Math.ceil(text.length / 45))}
          className={fieldClasses} autoComplete="off" />
      </div>
    );
  }
  return (
    <div>
      {label}
      <input id={id} name={input.path} required={!input.optional} defaultValue={text}
        type={number ? "number" : "text"} inputMode={number ? (input.kind === "cents" ? "decimal" : "numeric") : undefined}
        min={number ? 1 : undefined} step={input.kind === "cents" ? 0.01 : number ? 1 : undefined}
        className={fieldClasses} autoComplete="off" />
    </div>
  );
}

const fieldStyles = "[&_[data-field]]:cursor-pointer [&_[data-field]:hover]:outline-1 [&_[data-field]:hover]:outline-offset-4 [&_[data-field]:hover]:outline-dashed [&_[data-field]:hover]:outline-gold/70 [&_[data-field]:focus-visible]:outline-2 [&_[data-field]:focus-visible]:outline-offset-4 [&_[data-field]:focus-visible]:outline-gold [@media(hover:none)]:[&_[data-field]]:outline-1 [@media(hover:none)]:[&_[data-field]]:outline-offset-4 [@media(hover:none)]:[&_[data-field]]:outline-dashed [@media(hover:none)]:[&_[data-field]]:outline-gold/30";

/** Staff edit the real page: a click on a text or photo opens a text box beside it, and the page re-renders as
 * they type. Nothing reaches guests until "Save and update", which saves and publishes the whole document. */
export function PageEditor({ page, document: initial, base: initialBase, text, photoText }: {
  page: EditablePage; document: ContentDocument; base: number | null; text: EditorText; photoText?: { tooBig: string; resized: string } }) {
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [base, setBase] = useState(initialBase);
  const [open, setOpen] = useState<Open | null>(null);
  const [lang, setLang] = useState<Locale>("en");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [pending, startTransition] = useTransition();
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const dirty = draft !== saved;
  const dirtyRef = useRef(dirty);
  useEffect(() => { dirtyRef.current = dirty; }, [dirty]);

  useEffect(() => {
    const onUnload = (event: BeforeUnloadEvent) => { if (dirtyRef.current) event.preventDefault(); };
    const onClick = (event: globalThis.MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!link || link.getAttribute("href")?.startsWith("#")) return;
      // Links inside the page being edited (Call, See banquets) do not navigate away from the editor.
      if (root.current?.contains(link)) { event.preventDefault(); return; }
      if (dirtyRef.current && !window.confirm(text.leave)) { event.preventDefault(); event.stopPropagation(); }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => { window.removeEventListener("beforeunload", onUnload); document.removeEventListener("click", onClick, true); };
  }, [text.leave]);

  // Opens the dialog beside the text it edits, keeping it inside the window. Below md it is a bottom sheet
  // (classes on the dialog) and the page scrolls so the text being typed stays visible above it.
  useEffect(() => {
    const box = dialog.current;
    if (!open || !box) return;
    if (!box.open) box.showModal();
    const place = () => {
      // The clicked text (the same text can appear twice, as in the footer), else the first one with that path.
      const clicked = open.mode === "fields" && open.anchor?.isConnected ? open.anchor : undefined;
      const target = clicked ?? root.current?.querySelector(`[data-field="${CSS.escape(open.path)}"]`);
      const { offsetWidth: width, offsetHeight: height } = box;
      if (innerWidth < 768) {
        box.style.top = box.style.left = "";
        const rect = target?.getBoundingClientRect();
        const room = innerHeight - height - 16;
        if (rect && (rect.bottom > room || rect.top < 80)) scrollBy({ top: rect.top - Math.max(80, room - rect.height) });
        return;
      }
      target?.scrollIntoView({ block: "nearest" });
      const rect = target?.getBoundingClientRect();
      const top = !rect ? 16 : rect.bottom + 8 + height <= innerHeight - 16 ? rect.bottom + 8 : Math.max(16, rect.top - height - 8);
      box.style.top = `${top}px`;
      box.style.left = `${Math.min(Math.max(16, rect?.left ?? 16), innerWidth - width - 16)}px`;
    };
    place();
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [open]);

  // Links inside the edited page (Call, See banquets) do nothing here, so they are no tab stops either.
  // Each editable text is named in the staff language: "Edit dish: Borscht".
  useEffect(() => {
    root.current?.querySelectorAll("[data-field]").forEach((target) => {
      const label = text.labels[fieldLabel(target.getAttribute("data-field")!)].split(",")[0].toLowerCase();
      const shown = target.getAttribute("data-text");
      target.setAttribute("aria-label", `${text.edit} ${label}${shown ? `: ${shown}` : ""}`);
    });
    root.current?.querySelectorAll("a[href]:not([href^='#'])").forEach((link) => {
      link.setAttribute("tabindex", "-1");
      link.setAttribute("aria-hidden", "true");
    });
  });

  function close() { dialog.current?.close(); setOpen(null); setUploadError(""); }
  function cancel() { if (open?.mode === "fields") setDraft(open.snapshot); close(); }

  function openFields(path: string, snapshot = draft, anchor?: Element) {
    const inputs = inputsIn(snapshot, path, lang);
    if (inputs.length) setOpen({ mode: "fields", path, inputs, snapshot, anchor });
  }

  function add(list: string) {
    if (/^gallery\.\d+\.photos$/.test(list)) { setOpen({ mode: "upload", path: list, list }); return; }
    const made = template(list);
    const items = getAt(draft, list) as unknown[] | undefined;
    if (!made || !items) return;
    const next = structuredClone(draft);
    (getAt(next, list) as unknown[]).push(made.value);
    const path = made.focus ? `${list}.${items.length}.${made.focus}` : `${list}.${items.length}`;
    setDraft(next);
    // Cancel takes the new entry away again.
    openFields(path, draft);
  }

  function onClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as Element;
    const button = target.closest("[data-add]");
    if (button) { add(button.getAttribute("data-add")!); return; }
    const editable = target.closest("[data-field]");
    if (editable) openFields(editable.getAttribute("data-field")!, draft, editable);
  }
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as Element;
    if ((event.key === "Enter" || event.key === " ") && target.hasAttribute("data-field")) {
      event.preventDefault();
      openFields(target.getAttribute("data-field")!, draft, target);
    }
  }

  // Every keystroke re-renders the page behind the dialog.
  function onInput(event: SyntheticEvent<HTMLFormElement>) {
    if (open?.mode !== "fields") return;
    const form = new FormData(event.currentTarget);
    setDraft((current) => open.inputs.reduce((document, input) => {
      const value = readValue(form, input);
      return value === null ? document : writeAt(document, input.path, value, lang);
    }, current));
  }

  function moveOrDelete(entry: NonNullable<ReturnType<typeof entryOf>>, step: number | "delete") {
    setDraft((current) => change(current, entry.path, (list, key) => {
      const index = Number(key);
      if (step === "delete") { list.splice(index, 1); return; }
      const other = index + step;
      if (other >= 0 && other < list.length) [list[index], list[other]] = [list[other], list[index]];
    }));
    close();
  }

  function upload(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (open?.mode !== "upload") return;
    const form = new FormData(event.currentTarget);
    const alt = String(form.get("alt") ?? "").trim();
    form.delete("alt");
    const target = open;
    startTransition(async () => {
      const result = await uploadPhoto(form);
      if ("error" in result) { setUploadError(result.error); return; }
      const picture = { media: result.media, aspect: result.aspect, sourceDate: result.date, sourceUrl: result.url };
      setDraft((current) => {
        if (target.photo) {
          const { src: _src, sourceUrl: _url, ...old } = getAt(current, target.photo) as GalleryPhoto;
          void _src; void _url;
          return setAt(current, target.photo, JSON.parse(JSON.stringify({ ...old, ...picture })));
        }
        const next = structuredClone(current);
        (getAt(next, target.list!) as unknown[]).push(JSON.parse(JSON.stringify({ id: newId("photo"), alt, ...picture })));
        return next;
      });
      close();
    });
  }

  function save() {
    const sent = draft;
    setStatus(null);
    startTransition(async () => {
      const result = await saveDocument(base, sent);
      if ("error" in result) {
        // Saved but not published: the next click retries publishing that draft instead of hitting "stale".
        if ("draft" in result && typeof result.draft === "number") setBase(result.draft);
        setStatus({ ok: false, text: result.error });
        return;
      }
      setBase(result.base);
      setSaved(sent);
      setStatus({ ok: true, text: text.live });
    });
  }

  const built = toSiteContent(draft);
  // Staff-only copies of the photos, so photos not yet on the website show here.
  const content: SiteContent = { ...built, gallery: built.gallery.map((group) => ({ ...group, photos: group.photos.map((photo) => (
    { ...photo, src: photo.src?.replace(/^\/media\//, "/admin/media/") })) })) };
  const copy: PageCopy = { t: withOverrides(getDictionary(lang), draft.copy?.[lang]), translate: makeTranslate(lang, draft.contentRu),
    locale: lang, editable: lang, add: text.add };
  const body = {
    home: <HomeBody {...copy} content={content} />,
    menu: <MenuBody {...copy} content={content} />,
    events: <PrivateEventsBody {...copy} tiers={content.packages} />,
    gallery: <GalleryBody {...copy} groups={content.gallery} />,
    about: <AboutBody {...copy} />,
    contact: <ContactBody {...copy} content={content} />,
    testimonials: <TestimonialsBody {...copy} />,
  }[page];
  const entry = open?.mode === "fields" ? entryOf(open.path) : undefined;
  const entryCount = entry ? (getAt(draft, entry.list) as unknown[]).length : 0;
  const today = new Date();
  const maxDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  return (
    <>
      <p className="mt-6 max-w-prose text-sm leading-6 text-ivory-muted">
        {text.hint} {text.fixed}
      </p>

      <div role="group" aria-label={text.language} className="mt-6 flex flex-wrap items-center gap-2">
        {(["en", "ru"] as const).map((code) => (
          <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLang(code)}
            className={lang === code ? smallPrimaryButtonClasses : smallButtonClasses}>
            {code === "en" ? text.english : text.russian}
          </button>
        ))}
        <p className="text-sm leading-6 text-ivory-muted">
          {lang === "en" ? text.englishHint : text.russianHint}
        </p>
      </div>

      <div ref={root} onClick={onClick} onKeyDown={onKeyDown} lang={lang}
        className={`mt-6 border border-dashed border-gold/50 [&>header]:relative ${fieldStyles}`}>
        <HeaderBody t={copy.t} locale={lang} />
        <div className="py-2">{body}</div>
        <FooterBody {...copy} hours={content.hours} />
      </div>

      <div className="sticky bottom-0 z-40 -mx-6 mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-gold/30 bg-ink-900 px-6 py-4 sm:-mx-8 sm:px-8">
        <button type="button" onClick={save} disabled={pending || !dirty}
          className={`${smallPrimaryButtonClasses} disabled:cursor-not-allowed disabled:opacity-60`}>
          {pending && !open ? text.saving : text.save}
        </button>
        <p role="status" className={`text-sm ${status?.ok ? "text-gold-bright" : "text-ivory-muted"}`}>
          {status?.ok ? status.text : status ? "" : dirty ? text.notSaved : ""}
        </p>
        <p role="alert" className="text-sm text-ivory">{status && !status.ok ? status.text : ""}</p>
      </div>

      <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); cancel(); }} aria-label={text.edit}
        className="fixed m-0 max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] overflow-y-auto border border-gold bg-ink-900 p-5 text-ivory backdrop:bg-ink-950/30 max-md:inset-x-0 max-md:top-auto max-md:bottom-0 max-md:max-h-[50dvh] max-md:w-full max-md:max-w-none max-md:border-x-0 max-md:border-b-0">
        {open?.mode === "fields" ? (
          <form key={open.path} method="dialog" onInput={onInput} onSubmit={close} className="grid gap-5">
            {open.inputs.map((input) => <InputField key={input.path} input={input} value={readAt(draft, input.path, lang)} text={text} />)}
            <div className="flex flex-wrap gap-2">
              <button type="submit" className={smallPrimaryButtonClasses}>{text.done}</button>
              <button type="button" onClick={cancel} className={smallButtonClasses}>{text.cancel}</button>
            </div>
            {entry && lang === "en" ? (
              <div className="flex flex-wrap gap-2 border-t border-ivory/15 pt-4">
                {/^gallery\.\d+\.photos\.\d+$/.test(entry.path) ? (
                  <button type="button" className={smallButtonClasses}
                    onClick={() => setOpen({ mode: "upload", path: entry.path, photo: entry.path })}>{text.replacePhoto}</button>
                ) : null}
                <button type="button" className={smallButtonClasses} disabled={entry.index === 0}
                  onClick={() => moveOrDelete(entry, -1)}>{text.moveUp}</button>
                <button type="button" className={smallButtonClasses} disabled={entry.index >= entryCount - 1}
                  onClick={() => moveOrDelete(entry, 1)}>{text.moveDown}</button>
                <button type="button" className={smallButtonClasses} disabled={entryCount <= entry.min}
                  onClick={() => moveOrDelete(entry, "delete")}>{text.remove[entry.noun]}</button>
              </div>
            ) : null}
          </form>
        ) : open?.mode === "upload" ? (
          <form key={open.path} onSubmit={upload} className="grid gap-5">
            <p className="font-serif text-xl">{open.photo ? text.replacePhoto : text.addPhoto}</p>
            <div>
              <label htmlFor="edit-photo-file" className={labelClasses}>{text.photo}</label>
              <PhotoFileInput id="edit-photo-file" name="file" className={fieldClasses} text={photoText} />
            </div>
            {open.photo ? null : (
              <div>
                <label htmlFor="edit-photo-alt" className={labelClasses}>{text.photoShows}</label>
                <input id="edit-photo-alt" name="alt" required maxLength={200} className={fieldClasses} autoComplete="off" />
              </div>
            )}
            <div>
              <label htmlFor="edit-photo-date" className={labelClasses}>{text.dateTaken}</label>
              <input id="edit-photo-date" name="date" type="date" required min={EARLIEST_PHOTO_DATE} max={maxDate} className={fieldClasses} />
            </div>
            <div>
              <label htmlFor="edit-photo-url" className={labelClasses}>{text.source}</label>
              <input id="edit-photo-url" name="url" type="url" placeholder="https://" className={fieldClasses} autoComplete="off" />
            </div>
            {uploadError ? <p role="alert" className="text-sm text-ivory">{uploadError}</p> : null}
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={pending} className={`${smallPrimaryButtonClasses} disabled:opacity-60`}>
                {pending ? text.uploading : text.upload}
              </button>
              <button type="button" onClick={close} className={smallButtonClasses}>{text.cancel}</button>
            </div>
          </form>
        ) : null}
      </dialog>
    </>
  );
}
