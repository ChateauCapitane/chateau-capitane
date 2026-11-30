import { AddButton, copy, field, type PageCopy } from "@/components/admin/page-editor/fields";
import { CallCtaView } from "@/components/ui/call-cta-view";
import { Eyebrow } from "@/components/ui/eyebrow";
import type { BanquetTier } from "@/lib/data/private-events";

/** Sits in a `divide-y` list, so its padding sets the space either side of each rule.
 * `path` (editor only): this package in ContentDocument, e.g. `packages.1`. */
export function TierSection({ tier, t: dictionary, translate, locale, editable, add, path = "" }: PageCopy & { tier: BanquetTier; path?: string }) {
  const t = dictionary.events;
  return (
    <section
      id={tier.id}
      className="scroll-mt-16 py-12 first:pt-0 lg:scroll-mt-4"
    >
      <h2 className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 font-serif text-3xl leading-tight tracking-tight text-ivory sm:text-4xl">
        <span {...field(editable, `${path}.name`, tier.name)}>{translate(tier.name)}</span>{" "}
        <span {...field(editable, `${path}.pricePerPersonCents`, `$${tier.pricePerPerson}`)} className="tabular-nums text-gold">${tier.pricePerPerson}</span>
      </h2>
      <Eyebrow className="mt-3">{copy(editable, "events.perPerson", t.perPerson)}</Eyebrow>

      <p {...field(editable, `${path}.summary`, tier.summary)} className="mt-5 max-w-prose leading-7 text-ivory-muted">
        {translate(tier.summary)}
      </p>

      {tier.minGuests ? (
        <p {...field(editable, `${path}.minGuests`, String(tier.minGuests))} className="mt-2 text-sm text-ivory-muted">
          {t.minGuests(tier.minGuests)}
        </p>
      ) : null}

      <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
        {tier.courses.map((course, courseIndex) => (
          <div key={editable ? courseIndex : course.label}>
            <Eyebrow as="h3">
              {editable ? <span {...field(editable, `${path}.courses.${courseIndex}.label`, course.label)}>{translate(course.label)}</span> : translate(course.label)}
            </Eyebrow>
            <ul className="mt-4 space-y-2 text-sm leading-6 text-ivory">
              {course.items.map((item, index) => (
                <li key={editable ? index : item} {...field(editable, `${path}.courses.${courseIndex}.items.${index}`, item)}>{translate(item)}</li>
              ))}
            </ul>
            <AddButton editable={editable} add={add} label="dish" list={`${path}.courses.${courseIndex}.items`} className="mt-4" />
          </div>
        ))}
      </div>
      <AddButton editable={editable} add={add} label="course" list={`${path}.courses`} className="mt-6" />

      <CallCtaView variant="secondary" className="mt-10" locale={locale} />
    </section>
  );
}
