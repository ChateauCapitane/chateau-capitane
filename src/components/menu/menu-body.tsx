import { AddButton, copy, field, type PageCopy } from "@/components/admin/page-editor/fields";
import { Container } from "@/components/layout/container";
import { MenuSection } from "@/components/menu/menu-section";
import { CallCtaView } from "@/components/ui/call-cta-view";
import { CtaLinkView } from "@/components/ui/cta-link-view";
import { Eyebrow } from "@/components/ui/eyebrow";
import { PageHeader } from "@/components/ui/page-header";
import { SectionIndex } from "@/components/ui/section-index";
import { formatHours } from "@/lib/data/site";
import type { SiteContent } from "@/lib/server/content/document";

/** The menu page for one language. `editable`: the staff page editor's mode (field paths and add buttons). */
export function MenuBody({ content, t, translate, locale, editable, add }: PageCopy & { content: SiteContent }) {
  const categories = content.menuCategories;
  const lunchCourses = content.lunchCourses;
  const diningHours = formatHours(content.hours.dining, locale);

  return (
    <Container className="pb-20 pt-14 md:pb-28 md:pt-20">
      <PageHeader
        eyebrow={editable ? <span {...field(editable, "hours.dining", diningHours)}>{diningHours}</span> : diningHours}
        title={copy(editable, "menu.title", t.menu.title)}
        intro={copy(editable, "menu.intro", t.menu.intro)}
      />

      <section
        id="lunch-special"
        className="mt-16 bg-ink-800 px-6 py-10 sm:px-10 sm:py-12 md:mt-20"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
          <div>
            <h2 className="font-serif text-2xl tracking-tight text-ivory sm:text-3xl">
              {copy(editable, "menu.lunchTitle", t.menu.lunchTitle)}
            </h2>
            <p className="mt-2 leading-7 text-ivory-muted">
              {t.menu.lunchNote}
            </p>
          </div>
          <div className="sm:text-right">
            <p {...field(editable, "lunchSpecialPriceCents", `$${content.lunchSpecialPrice}`)} className="font-serif text-5xl leading-none tabular-nums text-gold">
              ${content.lunchSpecialPrice}
            </p>
            <Eyebrow className="mt-3">
              {editable ? <span {...field(editable, "hours.lunchSpecial", formatHours(content.hours.lunchSpecial, locale))}>{formatHours(content.hours.lunchSpecial, locale)}</span>
                : formatHours(content.hours.lunchSpecial, locale)}
            </Eyebrow>
          </div>
        </div>

        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {lunchCourses.map((course, courseIndex) => (
            <div key={course.label}>
              <Eyebrow as="h3">{translate(course.label)}</Eyebrow>
              <ul className="mt-4 space-y-2 text-sm leading-6 text-ivory">
                {course.options.map((option, index) => (
                  <li key={editable ? index : option} {...field(editable, `lunchOptions.${courseIndex}.${index}`, option)}>
                    {translate(option)}
                  </li>
                ))}
              </ul>
              <AddButton editable={editable} add={add} label="option" list={`lunchOptions.${courseIndex}`} className="mt-4" />
            </div>
          ))}
        </div>
      </section>

      <div className="mt-16 md:mt-20 lg:grid lg:grid-cols-12 lg:gap-12">
        <SectionIndex
          label={t.menu.sections}
          items={categories.map((category) => ({
            id: category.id,
            label: translate(category.name),
          }))}
          className="lg:col-span-3"
        />

        <div className="mt-10 divide-y divide-ivory/10 lg:col-span-9 lg:mt-0">
          {categories.map((category, index) => (
            <MenuSection key={category.id} category={category} translate={translate} editable={editable} add={add} path={`menuCategories.${index}`} />
          ))}
          {editable === "en" ? (
            <div className="py-12"><AddButton editable={editable} add={add} label="menuSection" list="menuCategories" /></div>
          ) : null}

          <section className="pt-12">
            <h2 className="sr-only">{t.menu.policies}</h2>
            <ul className="space-y-2 text-sm leading-6 text-ivory-muted">
              {content.menuNotes.map((note, index) => (
                <li key={editable ? index : note} {...field(editable, `menuNotes.${index}`, note)}>{translate(note)}</li>
              ))}
            </ul>
            <AddButton editable={editable} add={add} label="policy" list="menuNotes" className="mt-4" />
            <div className="mt-10 flex flex-wrap gap-3">
              <CallCtaView locale={locale} />
              <CtaLinkView href="/private-events" variant="secondary" locale={locale}>
                {t.cta.seeBanquets}
              </CtaLinkView>
            </div>
          </section>
        </div>
      </div>
    </Container>
  );
}
