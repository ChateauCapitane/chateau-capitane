import type { PageCopy } from "@/components/admin/page-editor/fields";
import { getLocale } from "@/lib/i18n/get-locale";
import { getLocalizedCopy } from "@/lib/server/content/content";

/** The page's language, its text with the published staff edits, and the menu/banquet/gallery translator. */
export async function getPageCopy(): Promise<PageCopy> {
  const locale = await getLocale();
  const { dictionary, translate } = await getLocalizedCopy(locale);
  return { t: dictionary, translate, locale };
}
