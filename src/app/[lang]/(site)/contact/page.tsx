import type { Metadata } from "next";
import { ContactBody } from "@/components/contact/contact-body";
import { getPageCopy } from "@/components/layout/page-copy";
import { formatHours, site } from "@/lib/data/site";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";
import { pageMetadata } from "@/lib/metadata";
import { getSiteContent } from "@/lib/server/content/content";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDictionary(locale).meta;
  const { hours } = await getSiteContent();
  return pageMetadata({
    locale,
    title: t.contactTitle,
    description: t.contactDescription(site.address.full, formatHours(hours.dining, locale), site.phone.display),
    path: "/contact",
  });
}

export default async function ContactPage() {
  const [copy, content] = await Promise.all([getPageCopy(), getSiteContent()]);
  return <ContactBody {...copy} content={content} />;
}
