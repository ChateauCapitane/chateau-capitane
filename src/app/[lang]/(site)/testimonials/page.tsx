import type { Metadata } from "next";

import { getPageCopy } from "@/components/layout/page-copy";
import { TestimonialsBody } from "@/components/testimonials/testimonials-body";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDictionary(locale).meta;
  return pageMetadata({
    locale,
    title: t.testimonialsTitle,
    description: t.testimonialsDescription,
    path: "/testimonials",
  });
}

export default async function TestimonialsPage() {
  return <TestimonialsBody {...await getPageCopy()} />;
}
