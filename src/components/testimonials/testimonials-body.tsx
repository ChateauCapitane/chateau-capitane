import { copy, type PageCopy } from "@/components/admin/page-editor/fields";
import { Container } from "@/components/layout/container";
import { TestimonialCard } from "@/components/testimonials/testimonial-card";
import { CtaLinkView } from "@/components/ui/cta-link-view";
import { PageHeader } from "@/components/ui/page-header";
import { getTestimonials, type Testimonial } from "@/lib/data/testimonials";
import { site } from "@/lib/data/site";

/** Author line and spacing, measured in quote characters. */
const CAPTION_WEIGHT = 150;

// CSS columns balance badly around long quotes, so place each in the shorter column.
function splitIntoColumns(
  testimonials: Testimonial[],
): [Testimonial[], Testimonial[]] {
  const columns: [Testimonial[], Testimonial[]] = [[], []];
  const heights = [0, 0];

  for (const testimonial of testimonials) {
    const target = heights[0] <= heights[1] ? 0 : 1;
    columns[target].push(testimonial);
    heights[target] += testimonial.quote.length + CAPTION_WEIGHT;
  }

  return columns;
}

/** The testimonials page for one language; also rendered by the staff page editor. Guest quotes are fixed. */
export function TestimonialsBody({ t: dictionary, locale, editable }: PageCopy) {
  const t = dictionary.testimonials;
  const columns = splitIntoColumns(getTestimonials());

  return (
    <Container className="pb-20 pt-14 md:pb-28 md:pt-20">
      <PageHeader
        eyebrow={copy(editable, "testimonials.eyebrow", t.eyebrow)}
        title={copy(editable, "testimonials.title", t.title)}
        intro={copy(editable, "testimonials.intro", t.intro)}
      />

      <div className="mt-16 grid gap-x-12 gap-y-10 md:mt-20 md:grid-cols-2">
        {columns.map((column, index) => (
          <div key={index} className="space-y-10">
            {column.map((testimonial) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} />
            ))}
          </div>
        ))}
      </div>

      <section className="mt-20 bg-ink-800 px-6 py-10 sm:px-10 sm:py-12 md:mt-24">
        <h2 className="font-serif text-2xl tracking-tight text-ivory sm:text-3xl">
          {copy(editable, "testimonials.recentTitle", t.recentTitle)}
        </h2>
        <p className="mt-4 max-w-prose leading-7 text-ivory-muted">
          {copy(editable, "testimonials.recent", t.recent)}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <CtaLinkView href={site.social.yelp} locale={locale}>{t.writeReview}</CtaLinkView>
          <CtaLinkView href="/contact" variant="secondary" locale={locale}>
            {t.tellUs}
          </CtaLinkView>
        </div>
      </section>
    </Container>
  );
}
