import type { Metadata } from "next";

import { AboutBody } from "@/components/about/about-body";
import { getPageCopy } from "@/components/layout/page-copy";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDictionary(locale).meta;
  return pageMetadata({ locale, title: t.aboutTitle, description: t.aboutDescription, path: "/about" });
}

export default async function AboutPage() {
  return <AboutBody {...await getPageCopy()} />;
}
