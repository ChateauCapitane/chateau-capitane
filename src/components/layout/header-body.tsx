import Link from "next/link";

import { Container } from "@/components/layout/container";
import { MobileNavToggle } from "@/components/layout/mobile-nav-toggle";
import { NavLinks } from "@/components/layout/nav-links";
import { LogoMark } from "@/components/ui/logo-mark";
import { BookCtaView } from "@/components/ui/book-cta-view";
import { focusRing } from "@/components/ui/styles";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { site } from "@/lib/data/site";
import type { Dictionary } from "@/lib/i18n/en";
import { localePath, type Locale } from "@/lib/i18n/locales";
import { localizedNav } from "@/lib/i18n/nav";

const [firstWord, ...restWords] = site.name.split(" ");

/** The public header for one language (all fixed text: navigation, buttons); also rendered by the staff page editor. */
export function HeaderBody({ t, locale }: { t: Dictionary; locale: Locale }) {
  const { main: links } = localizedNav(locale);
  return (
    <header className="sticky top-0 z-40 border-b border-gold/25 bg-ink-900/90 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4 max-[375px]:gap-2 lg:h-20">
          <Link
            href={localePath(locale, "/")}
            translate="no"
            className={`flex items-center gap-3 font-serif text-sm uppercase tracking-caps text-ivory max-[375px]:gap-2 max-[375px]:text-xs sm:text-lg ${focusRing}`}
          >
            <LogoMark className="h-10 w-auto shrink-0 text-gold lg:h-12" />
            {/* Two lines below xs, where one line plus the mark can't fit beside Call and the menu button.
                Below 375px (320px reflow, WCAG 1.4.10) gaps, type and Call padding tighten so the row fits. */}
            <span className="leading-tight">
              <span className="block whitespace-nowrap xs:inline">
                {firstWord}
              </span>{" "}
              <span className="block whitespace-nowrap xs:inline">
                {restWords.join(" ")}
              </span>
            </span>
          </Link>

          <NavLinks links={links} label={t.aria.main} />

          <div className="hidden items-center gap-4 lg:flex">
            <LanguageSwitch other={t.otherLanguage} />
            <a
              href={site.phone.href}
              aria-label={t.header.callAria(site.phone.display)}
              className={`inline-flex min-h-11 items-center whitespace-nowrap text-sm font-semibold text-gold ${focusRing}`}
            >
              <span className="xl:hidden">{t.header.call}</span>
              <span className="hidden xl:inline">{site.phone.display}</span>
            </a>
            <BookCtaView locale={locale} className="px-4" />
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <a
              href={site.phone.href}
              aria-label={t.header.callAria(site.phone.display)}
              className={`inline-flex min-h-11 items-center whitespace-nowrap px-2 text-xs font-semibold uppercase tracking-caps text-gold max-[375px]:px-1 max-[375px]:tracking-wide max-[375px]:min-w-11 ${focusRing}`}
            >
              {t.header.call}
            </a>
            <LanguageSwitch other={t.otherLanguage} className="min-w-11" />
            <MobileNavToggle
              links={links}
              phone={site.phone}
              labels={{
                open: t.aria.openMenu,
                close: t.aria.closeMenu,
                nav: t.aria.mobile,
                call: t.header.call,
              }}
              book={<BookCtaView locale={locale} className="mb-2 mt-4 w-full" />}
            />
          </div>
        </div>
      </Container>
    </header>
  );
}
