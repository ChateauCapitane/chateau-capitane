import { copy, type PageCopy } from "@/components/admin/page-editor/fields";
import { Container } from "@/components/layout/container";
import { BookCtaView } from "@/components/ui/book-cta-view";
import { CallCtaView } from "@/components/ui/call-cta-view";
import { ChartRose } from "@/components/ui/chart-rose";
import { CtaLinkView } from "@/components/ui/cta-link-view";

export function Hero({ t, locale, editable }: PageCopy) {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-56 -top-40 -z-10 size-160 text-gold opacity-40 md:-right-40 md:top-1/2 md:size-176 md:-translate-y-1/2 md:opacity-75"
      >
        <ChartRose className="size-full motion-safe:animate-chart" />
      </div>

      <Container className="pb-16 pt-20 md:pb-20 md:pt-28 lg:pt-32">
        <div className="max-w-3xl">
          <h1 className="font-serif text-5xl leading-display tracking-tight text-ivory sm:text-6xl lg:text-7xl">
            <span className="mb-8 block font-sans text-xs font-semibold uppercase tracking-caps text-gold motion-safe:animate-rise">
              {copy(editable, "home.eyebrow", t.home.eyebrow)}
            </span>
            {copy(editable, "home.titleLine1", t.home.titleLine1)}{" "}
            <span className="block italic text-gold">
              {copy(editable, "home.titleLine2", t.home.titleLine2)}
            </span>
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-8 text-ivory-muted">
            {copy(editable, "home.intro", t.home.intro)}
          </p>
          <div className="mt-12 flex flex-wrap gap-3">
            <BookCtaView locale={locale} />
            <CallCtaView variant="secondary" locale={locale} />
            <CtaLinkView href="/menu" variant="secondary" locale={locale}>{t.cta.seeMenu}</CtaLinkView>
          </div>
        </div>
      </Container>
    </section>
  );
}
