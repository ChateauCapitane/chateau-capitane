import { GalleryBody } from "@/components/gallery/gallery-body";
import { getPageCopy } from "@/components/layout/page-copy";
import type { PhotoGroup } from "@/lib/data/gallery";

/** The gallery page body, shared by the public page and the staff preview. */
export async function GalleryView({ groups }: { groups: PhotoGroup[] }) {
  return <GalleryBody groups={groups} {...await getPageCopy()} />;
}
