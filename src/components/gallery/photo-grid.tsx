import { field } from "@/components/admin/page-editor/fields";
import { PlaceholderImageView } from "@/components/ui/placeholder-image-view";
import type { Photo } from "@/lib/data/gallery";
import type { Locale } from "@/lib/i18n/locales";

/** `path` (editor only): this list in ContentDocument, e.g. `gallery.1.photos`. */
export function PhotoGrid({ photos, translate, locale, editable, path = "" }: { photos: Photo[]; translate: (text: string) => string; locale: Locale; editable?: Locale; path?: string }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {photos.map((photo, index) => (
        <li
          key={photo.id}
          className={photo.feature ? "sm:col-span-2" : undefined}
        >
          <figure {...field(editable, `${path}.${index}`, photo.alt)}>
            <PlaceholderImageView
              label={translate(photo.alt)}
              aspect={photo.aspect}
              src={photo.src}
              locale={locale}
            />
            {photo.caption ? (
              <figcaption className="mt-3 text-sm leading-6 text-ivory-muted">
                {translate(photo.caption)}
              </figcaption>
            ) : null}
          </figure>
        </li>
      ))}
    </ul>
  );
}
