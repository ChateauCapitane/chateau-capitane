"use client";

import { usePathname } from "next/navigation";

import { focusRing } from "@/components/ui/styles";
import { localePath, locales, stripLocale, type Locale } from "@/lib/i18n/locales";

const NAMES: Record<Locale, string> = { en: "English", ru: "Русский" };

/** English / Русский for the staff pages: the same admin page in the other language (ADR-0009). Plain links, so
 * the page loads fresh under its own language; the session cookie exists for both paths. */
export function LanguageSwitch({ current, label }: { current: Locale; label: string }) {
  const path = stripLocale(usePathname());
  return (
    <nav aria-label={label} className="flex items-center gap-1 text-sm">
      {locales.map((locale) => locale === current ? (
        <span key={locale} lang={locale} aria-current="true" className="px-2 py-1 text-gold-bright">{NAMES[locale]}</span>
      ) : (
        <a key={locale} href={localePath(locale, path)} lang={locale} hrefLang={locale}
          className={`px-2 py-3 text-ivory-muted hover:text-gold-bright ${focusRing}`}>{NAMES[locale]}</a>
      ))}
    </nav>
  );
}
