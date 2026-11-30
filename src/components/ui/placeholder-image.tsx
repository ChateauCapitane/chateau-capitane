import { PlaceholderImageView, type PlaceholderImageProps } from "@/components/ui/placeholder-image-view";
import { getLocale } from "@/lib/i18n/get-locale";

/**
 * A photo slot. Renders the real photo once `src` is set; until then, holds
 * the exact aspect ratio the photo will occupy so nothing shifts when it
 * arrives.
 */
export async function PlaceholderImage(props: PlaceholderImageProps) {
  return <PlaceholderImageView {...props} locale={await getLocale()} />;
}
