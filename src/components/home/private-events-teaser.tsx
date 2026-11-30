import Link from "next/link";

import { copy, type PageCopy } from "@/components/admin/page-editor/fields";
import { Container } from "@/components/layout/container";
import { CtaLinkView } from "@/components/ui/cta-link-view";
import { Leader } from "@/components/ui/leader";
import { SectionHeading } from "@/components/ui/section-heading";
import { priceRange } from "@/components/private-events/private-events-body";
import type { BanquetTier } from "@/lib/data/private-events";
import { localePath } from "@/lib/i18n/locales";

/** Package names and prices are links here; they are edited on the private events page. */
export function PrivateEventsTeaser({ t, translate, locale, editable, tiers }: PageCopy & { tiers: BanquetTier[] }) {
  const { lowest, highest } = priceRange(tiers);

  return (
    <section className="bg-ink-800">
      <Container className="grid gap-14 py-20 md:grid-cols-12 md:items-center md:py-28">
        <div className="md:col-span-5">
          <SectionHeading
            eyebrow={copy(editable, "home.teaser.eyebrow", t.home.teaser.eyebrow)}
            intro={t.home.teaser.intro(lowest, highest)}
          >
            {copy(editable, "home.teaser.title", t.home.teaser.title)}
          </SectionHeading>
          <CtaLinkView href="/private-events" variant="secondary" className="mt-10" locale={locale}>
            {t.cta.seeBanquets}
          </CtaLinkView>
        </div>

        <ul className="md:col-span-6 md:col-start-7">
          {tiers.map((tier) => (
            <li key={tier.id}>
              <Link
                href={localePath(locale, `/private-events#${tier.id}`)}
                className="flex min-h-12 items-end gap-4 py-2.5 font-serif text-xl text-ivory transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <span>{translate(tier.name)}</span>
                <Leader />
                <span className="font-sans text-base tabular-nums">
                  ${tier.pricePerPerson}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
