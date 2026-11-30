import { FooterBody } from "@/components/layout/footer-body";
import { getPageCopy } from "@/components/layout/page-copy";
import { getLayoutContent } from "@/lib/server/content/content";

export async function Footer() {
  const { t, locale } = await getPageCopy();
  return <FooterBody t={t} locale={locale} hours={(await getLayoutContent()).hours} />;
}
