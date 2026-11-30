import { copy, EditableBlock, type PageCopy } from "@/components/admin/page-editor/fields";
import { Container } from "@/components/layout/container";
import { CallCtaView } from "@/components/ui/call-cta-view";
import { CtaLinkView } from "@/components/ui/cta-link-view";
import { PageHeader } from "@/components/ui/page-header";
import { PlaceholderImageView } from "@/components/ui/placeholder-image-view";
import { site } from "@/lib/data/site";

/** The about page for one language; also rendered by the staff page editor. */
export function AboutBody({ t: dict, locale, editable }: PageCopy) {
  const t = dict.about;
  return (
    <Container className="pb-20 pt-14 md:pb-28 md:pt-20">
      <div className="grid gap-12 md:grid-cols-12 md:items-center">
        <PageHeader
          eyebrow={copy(editable, "about.eyebrow", t.eyebrow)}
          title={copy(editable, "about.title", t.title)}
          intro={t.intro(site.name)}
          className="md:col-span-7"
        />

        <div className="md:col-span-4 md:col-start-9">
          <EditableBlock editable={editable} path="copy.about.chefPhoto" text={t.chefPhoto}>
            <PlaceholderImageView
              label={t.chefPhoto}
              aspect="aspect-3/4"
              locale={locale}
            />
          </EditableBlock>
        </div>
      </div>

      <div className="mt-20 grid gap-12 md:mt-28 md:grid-cols-12">
        <div className="md:col-span-7">
          <h2 className="font-serif text-3xl leading-tight tracking-tight text-ivory sm:text-4xl">
            {copy(editable, "about.twoKitchens", t.twoKitchens)}
          </h2>
          <div className="mt-6 space-y-6 text-lg leading-8 text-ivory-muted">
            <p>{copy(editable, "about.p1", t.p1)}</p>
            <p>{copy(editable, "about.p2", t.p2)}</p>
          </div>
        </div>

        <aside className="grid min-w-0 gap-6 md:col-span-4 md:col-start-9">
          <EditableBlock editable={editable} path="copy.about.roomPhoto" text={t.roomPhoto}>
            <PlaceholderImageView
              label={t.roomPhoto}
              aspect="aspect-4/3"
              locale={locale}
            />
          </EditableBlock>
          <EditableBlock editable={editable} path="copy.about.caviarPhoto" text={t.caviarPhoto}>
            <PlaceholderImageView
              label={t.caviarPhoto}
              aspect="aspect-4/5"
              src="/photos/caviar-service-instagram.jpg"
              locale={locale}
            />
          </EditableBlock>
        </aside>
      </div>

      <figure className="mt-20 bg-ink-800 px-6 py-14 sm:px-14 sm:py-20 md:mt-28">
        <blockquote>
          <p className="max-w-4xl font-serif text-2xl italic leading-snug tracking-tight text-ivory sm:text-4xl">
            {copy(editable, "about.quote", t.quote)}
          </p>
        </blockquote>
        <figcaption className="mt-8 text-xs font-semibold uppercase tracking-caps text-gold">
          {copy(editable, "about.quoteBy", t.quoteBy)}
        </figcaption>
      </figure>

      <div className="mt-20 max-w-2xl space-y-6 text-lg leading-8 text-ivory-muted md:mt-28">
        <p>{copy(editable, "about.p3", t.p3)}</p>
        <p>{copy(editable, "about.p4", t.p4)}</p>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <CtaLinkView href="/menu" locale={locale}>{dict.cta.seeMenu}</CtaLinkView>
        <CallCtaView variant="secondary" locale={locale} />
      </div>
    </Container>
  );
}
