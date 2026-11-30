import type { ReactNode } from "react";
import { smallButtonClasses } from "@/components/ui/styles";
import type { Dictionary } from "@/lib/i18n/en";
import type { Locale } from "@/lib/i18n/locales";

/** The editor's "Add …" button labels, in the staff language (admin.editor.add). */
export type AddText = Dictionary["admin"]["editor"]["add"];

/** What a page body needs to render one language: its text (`t`, with staff edits), the menu/banquet/gallery
 * translator, `editable`, the staff editor's language (off on public pages), and the editor's Add labels. */
export type PageCopy = { t: Dictionary; translate: (text: string) => string; locale: Locale; editable?: Locale; add?: AddText };

/** Marks a text or photo in a view as editable: the page editor finds it by its path into ContentDocument,
 * e.g. `menuCategories.2.items.5.priceCents`. Off (public pages): no attributes, so the output is unchanged.
 */
export function field(editable: Locale | undefined, path: string, text?: string) {
  // Russian view: prices, hours, guest counts and photos stay English-only.
  if (editable === "ru" && !inputsFor(path).some((input) => input.kind === "text")) return {};
  // The editor names it ("Edit dish: Borscht") in the staff language, from data-text.
  return editable ? { "data-field": path, "data-text": text, tabIndex: 0, role: "button" } : {};
}

/** Site text from the dictionary (`key` is its dotted path, "home.intro"): plain on public pages, in the
 * editor wrapped in a span that opens its text box. */
export function copy(editable: Locale | undefined, key: string, text: string): ReactNode {
  return editable ? <span {...field(editable, `copy.${key}`, text)}>{text}</span> : text;
}

/** A photo or block that opens the text box for `path` in the editor; on public pages just its children. */
export function EditableBlock({ editable, path, text, children }: { editable?: Locale; path: string; text: string; children: ReactNode }) {
  return editable ? <div {...field(editable, path, text)}>{children}</div> : children;
}

export type Kind = "text" | "cents" | "wholeCents" | "count" | "hours";
/** An input's `label` is a key of the staff dictionary's admin.editor.labels. */
export type Label = keyof Dictionary["admin"]["editor"]["labels"];
export type Input = { path: string; label: Label; kind: Kind; optional?: boolean };

const text = (path: string, label: Label, optional = false): Input => ({ path, label, kind: "text", optional });
// The last key of a path that has no rule below, to its label.
const LABELS: Record<string, Label> = {
  lunchOptions: "lunchOption", menuNotes: "diningPolicy", items: "dish", summary: "summary", label: "courseName",
  eyebrow: "eyebrow", title: "title", titleLine1: "titleLine1", titleLine2: "titleLine2",
  intro: "intro", name: "name", note: "note", quote: "quote", quoteBy: "quoteBy",
};

/** The text boxes a click on `path` opens; related optional texts (descriptions, notes) come along. */
export function inputsFor(path: string): Input[] {
  let m: RegExpMatchArray | null;
  if (path === "hours.dining" || path === "hours.lunchSpecial") {
    return [{ path, label: path === "hours.dining" ? "diningHours" : "lunchHours", kind: "hours" }];
  }
  if (path === "lunchSpecialPriceCents") return [{ path, label: "lunchPrice", kind: "wholeCents" }];
  if ((m = path.match(/^(menuCategories\.\d+\.items\.\d+)\.(?:name|description)$/))) {
    return [text(`${m[1]}.name`, "dish"), text(`${m[1]}.description`, "description", true)];
  }
  if ((m = path.match(/^(menuCategories\.\d+\.items\.\d+)\.priceCents$/))) {
    return [{ path, label: "price", kind: "cents", optional: true },
      text(`${m[1]}.priceNote`, "priceNote", true)];
  }
  if ((m = path.match(/^((?:menuCategories|gallery)\.\d+)\.(?:name|description)$/))) {
    return [text(`${m[1]}.name`, "sectionName"), text(`${m[1]}.description`, "description", true)];
  }
  if ((m = path.match(/^(packages\.\d+)\.(?:name|minGuests)$/))) {
    return [text(`${m[1]}.name`, "packageName"), { path: `${m[1]}.minGuests`, label: "minGuests", kind: "count", optional: true }];
  }
  if (/^packages\.\d+\.pricePerPersonCents$/.test(path)) return [{ path, label: "pricePerPerson", kind: "wholeCents" }];
  if (/^gallery\.\d+\.photos\.\d+$/.test(path)) return [text(`${path}.alt`, "photoShows"), text(`${path}.caption`, "caption", true)];
  const key = path.split(".").filter((part) => !/^\d+$/.test(part)).at(-1) ?? "";
  return [text(path, LABELS[key] ?? (/^p\d$/.test(key) ? "paragraph" : /Photo$/.test(key) ? "photoShows" : "text"))];
}

/** What a click on `path` edits, for its accessible name ("Edit dish"). */
export function fieldLabel(path: string): Label {
  if (/^gallery\.\d+\.photos\.\d+$/.test(path)) return "photo";
  const inputs = inputsFor(path);
  return (inputs.find((input) => input.path === path) ?? inputs[0]).label;
}

/** Appends a new entry to the list at `list`; the page editor handles the click. */
export function AddButton({ editable, add, label, list, className = "" }: {
  editable?: Locale; add?: AddText; label: keyof AddText; list: string; className?: string }) {
  // Lists change in the English view only; the Russian view translates what is there.
  return editable === "en" && add ? (
    <button type="button" data-add={list} className={`${smallButtonClasses} border-dashed ${className}`}>
      <span aria-hidden="true">+</span>{add[label]}
    </button>
  ) : null;
}
