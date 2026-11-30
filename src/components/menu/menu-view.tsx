import { getPageCopy } from "@/components/layout/page-copy";
import { MenuBody } from "@/components/menu/menu-body";
import type { SiteContent } from "@/lib/server/content/document";

/** The menu page body; also rendered by the staff preview with draft content. */
export async function MenuView({ content }: { content: SiteContent }) {
  return <MenuBody content={content} {...await getPageCopy()} />;
}
