import { contentRu } from "@/lib/i18n/content-ru";
import { en, type Dictionary } from "@/lib/i18n/en";
import type { Locale } from "@/lib/i18n/locales";
import { ru } from "@/lib/i18n/ru";

const dictionaries: Record<Locale, Dictionary> = { en, ru };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** A copy of `dictionary` with the given dotted paths replaced (through lists by index and objects, "home.dishes.2.note"). Only existing texts change; anything else in `overrides` is ignored. */
export function withOverrides<T extends object>(dictionary: T, overrides?: Record<string, string>): T {
  const result = { ...dictionary } as Record<string, unknown>;
  for (const [path, value] of Object.entries(overrides ?? {})) {
    const parts = path.split(".");
    let source = dictionary as Record<string, unknown>, target = result;
    for (const [index, part] of parts.entries()) {
      if (!Object.hasOwn(source, part)) break;
      const next = source[part];
      if (index === parts.length - 1) { if (typeof next === "string") target[part] = value; break; }
      // Each group or list is copied once on the way down, so the built-in dictionary is never changed.
      const list = Array.isArray(next);
      if (next === null || typeof next !== "object") break;
      const copy = target[part] === next ? (list ? [...next] : { ...next }) : target[part];
      target[part] = copy; source = next as Record<string, unknown>; target = copy as Record<string, unknown>;
    }
  }
  return result as T;
}

/** Translates menu, banquet and gallery text for `locale`: `extra` (staff-typed Russian) wins over content-ru.ts. */
export function makeTranslate(locale: Locale, extra?: Record<string, string>): (text: string) => string {
  return (text) => locale === "ru" && extra && Object.hasOwn(extra, text) ? extra[text] : translateContent(locale, text);
}

/** Menu, banquet and gallery text in the page's language; text with no translation stays in English. */
export function translateContent(locale: Locale, text: string): string {
  return locale === "ru" ? (Object.hasOwn(contentRu, text) ? contentRu[text] : text) : text;
}
