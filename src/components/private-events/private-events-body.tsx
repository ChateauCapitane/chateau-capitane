import { AddButton, copy, EditableBlock, type PageCopy } from "@/components/admin/page-editor/fields";
import { Container } from "@/components/layout/container";
import { TierSection } from "@/components/private-events/tier-section";
import { CallCtaView } from "@/components/ui/call-cta-view";
import { PageHeader } from "@/components/ui/page-header";
import { PlaceholderImageView } from "@/components/ui/placeholder-image-view";
import { SectionIndex } from "@/components/ui/section-index";
import type { BanquetTier } from "@/lib/data/private-events";

export function priceRange(tiers: BanquetTier[]) {
  const prices = tiers.map((tier) => tier.pricePerPerson);
  return { lowest: Math.min(...prices), highest: Math.max(...prices) };
}

/** The private events page for one language. `editable`: the staff page editor's mode (field paths and add buttons). */
export function PrivateEventsBody({ tiers, t: dictionary, translate, locale, editable, add }: PageCopy & { tiers: BanquetTier[] }) {
  const t = dictionary.events;
  const { lowest, highest } = priceRange(tiers);
  return (
    <Container className="pb-20 pt-14 md:pb-28 md:pt-20">
      <div className="grid gap-12 md:grid-cols-12 md:items-end">
        <PageHeader
          eyebrow={copy(editable, "events.eyebrow", t.eyebrow)}
          title={copy(editable, "events.title", t.title)}
          intro={t.intro(lowest, highest)}
          className="md:col-span-6"
        >
          <CallCtaView locale={locale} />
        </PageHeader>

        <div className="md:col-span-5 md:col-start-8">
          <EditableBlock editable={editable} path="copy.events.roomPhoto" text={t.roomPhoto}>
            <PlaceholderImageView
              label={t.roomPhoto}
              aspect="aspect-4/3"
              locale={locale}
            />
          </EditableBlock>
        </div>
      </div>

      <section className="mt-16 grid gap-4 bg-ink-800 px-6 py-10 sm:px-10 sm:py-12 md:mt-20 md:grid-cols-12 md:gap-10">
        <h2 className="font-serif text-2xl tracking-tight text-ivory sm:text-3xl md:col-span-4">
          {copy(editable, "events.bookingTitle", t.bookingTitle)}
        </h2>
        <p className="leading-7 text-ivory-muted md:col-span-8">
          {copy(editable, "events.booking", t.booking)}
        </p>
      </section>

      <div className="mt-16 md:mt-20 lg:grid lg:grid-cols-12 lg:gap-12">
        <SectionIndex
          label={t.packages}
          items={tiers.map((tier) => ({
            id: tier.id,
            label: `${translate(tier.name)} $${tier.pricePerPerson}`,
          }))}
          className="lg:col-span-3"
        />

        <div className="mt-10 divide-y divide-ivory/10 lg:col-span-9 lg:mt-0">
          {tiers.map((tier, index) => (
            <TierSection key={tier.id} tier={tier} t={dictionary} translate={translate} locale={locale} editable={editable} add={add} path={`packages.${index}`} />
          ))}
          {editable === "en" ? (
            <div className="py-12"><AddButton editable={editable} add={add} label="package" list="packages" /></div>
          ) : null}

          <section className="pt-12">
            <h2 className="font-serif text-2xl tracking-tight text-ivory sm:text-3xl">
              {copy(editable, "events.elseTitle", t.elseTitle)}
            </h2>
            <p className="mt-4 max-w-prose leading-7 text-ivory-muted">
              {copy(editable, "events.else", t.else)}
            </p>
            <CallCtaView className="mt-8" locale={locale} />
          </section>
        </div>
      </div>
    </Container>
  );
}
