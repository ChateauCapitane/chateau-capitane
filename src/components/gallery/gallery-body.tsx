import { AddButton, copy, field, type PageCopy } from "@/components/admin/page-editor/fields";
import { PhotoGrid } from "@/components/gallery/photo-grid";
import { Container } from "@/components/layout/container";
import { CallCtaView } from "@/components/ui/call-cta-view";
import { CtaLinkView } from "@/components/ui/cta-link-view";
import { PageHeader } from "@/components/ui/page-header";
import type { PhotoGroup } from "@/lib/data/gallery";

/** GalleryView for a given language. `editable`: the staff page editor's mode (field paths and add buttons),
 * which also shows photo slots still waiting for a picture and empty sections, so their paths keep their indexes. */
export function GalleryBody({ groups, t, translate, locale, editable, add }: PageCopy & { groups: PhotoGroup[] }) {
  const shown = editable ? groups : groups
    .map((group) => ({ ...group, photos: group.photos.filter((photo) => photo.src) }))
    .filter((group) => group.photos.length > 0);
  return (
    <Container className="pb-20 pt-14 md:pb-28 md:pt-20">
      <PageHeader
        eyebrow={copy(editable, "gallery.eyebrow", t.gallery.eyebrow)}
        title={copy(editable, "gallery.title", t.gallery.title)}
        intro={copy(editable, "gallery.intro", t.gallery.intro)}
      />

      <div className="mt-16 space-y-20 md:mt-20 md:space-y-24">
        {shown.map((group, index) => (
          <section key={group.id} id={group.id}>
            <h2 {...field(editable, `gallery.${index}.name`, group.name)} className="font-serif text-3xl leading-tight tracking-tight text-ivory sm:text-4xl">
              {translate(group.name)}
            </h2>
            {group.description ? (
              <p {...field(editable, `gallery.${index}.description`, group.description)} className="mt-3 max-w-prose leading-7 text-ivory-muted">
                {translate(group.description)}
              </p>
            ) : null}
            <div className="mt-8">
              <PhotoGrid photos={group.photos} translate={translate} locale={locale} editable={editable} path={`gallery.${index}.photos`} />
            </div>
            <AddButton editable={editable} add={add} label="photo" list={`gallery.${index}.photos`} className="mt-4" />
          </section>
        ))}
        {editable === "en" ? <AddButton editable={editable} add={add} label="gallerySection" list="gallery" /> : null}
      </div>

      <div className="mt-20 flex flex-wrap gap-3 md:mt-24">
        <CtaLinkView href="/private-events" locale={locale}>{t.cta.seeBanquets}</CtaLinkView>
        <CallCtaView variant="secondary" locale={locale} />
      </div>
    </Container>
  );
}
