import { HeaderBody } from "@/components/layout/header-body";
import { getPageCopy } from "@/components/layout/page-copy";

export async function Header() {
  const { t, locale } = await getPageCopy();
  return <HeaderBody t={t} locale={locale} />;
}
