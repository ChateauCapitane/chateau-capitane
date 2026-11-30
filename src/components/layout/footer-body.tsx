import Link from "next/link";

import { copy, field, type PageCopy } from "@/components/admin/page-editor/fields";
import { Container } from "@/components/layout/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { LogoMark } from "@/components/ui/logo-mark";
import { formatHours, site, type OpeningHours } from "@/lib/data/site";
import { localizedNav } from "@/lib/i18n/nav";

const socialLinks = [
  { href: site.social.facebook, label: "Facebook" },
  { href: site.social.instagram, label: "Instagram" },
  { href: site.social.yelp, label: "Yelp" },
];

const linkClasses =
  "inline-flex min-h-9 items-center text-ivory-muted transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/** The public footer for one language; also rendered by the staff page editor. */
export function FooterBody({ t, locale, editable, hours }: Omit<PageCopy, "translate"> & { hours: { dining: OpeningHours; lunchSpecial: OpeningHours } }) {
  const { main, footer } = localizedNav(locale);
  return (
    <footer className="border-t border-gold/20 bg-ink-950">
      <Container className="py-16 md:py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <LogoMark className="h-16 w-auto text-gold" />
            <p
              translate="no"
              className="mt-5 font-serif text-xl uppercase tracking-caps text-ivory"
            >
              {site.name}
            </p>
            <address className="mt-5 text-sm not-italic leading-6 text-ivory-muted">
              <span className="block">{site.address.street}</span>
              <span className="block">
                {site.address.city}, {site.address.state} {site.address.zip}
              </span>
            </address>
            <a
              href={site.phone.href}
              className="mt-2 inline-flex min-h-11 items-center font-semibold tabular-nums text-gold transition-colors hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {site.phone.display}
            </a>
          </div>

          <div className="lg:col-span-3">
            <Eyebrow as="h2">{copy(editable, "footer.hours", t.footer.hours)}</Eyebrow>
            <dl className="mt-5 space-y-3 text-sm leading-6 text-ivory-muted">
              <div>
                <dt className="text-ivory">{copy(editable, "info.dining", t.info.dining)}</dt>
                <dd {...field(editable, "hours.dining", formatHours(hours.dining, locale))}>{formatHours(hours.dining, locale)}</dd>
              </div>
              <div>
                <dt className="text-ivory">{copy(editable, "info.lunchSpecial", t.info.lunchSpecial)}</dt>
                <dd {...field(editable, "hours.lunchSpecial", formatHours(hours.lunchSpecial, locale))}>{formatHours(hours.lunchSpecial, locale)}</dd>
              </div>
            </dl>
          </div>

          <nav aria-label={t.aria.footer} className="sm:col-span-2 lg:col-span-4">
            <Eyebrow as="h2">{copy(editable, "footer.explore", t.footer.explore)}</Eyebrow>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 text-sm">
              {[...main, ...footer].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClasses}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-ivory/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex gap-6 text-sm">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className={linkClasses}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-sm text-ivory-muted">
            {t.footer.copyright(new Date().getFullYear(), site.name)}
          </p>
        </div>
      </Container>
    </footer>
  );
}
