import type { Metadata } from "next";

import { HomeBody } from "@/components/home/home-body";
import { getPageCopy } from "@/components/layout/page-copy";
import { RestaurantSchema } from "@/components/restaurant-schema";
import { formatHours } from "@/lib/data/site";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";
import { pageMetadata } from "@/lib/metadata";
import { getSiteContent } from "@/lib/server/content/content";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { hours, lunchSpecialPrice } = await getSiteContent();
  return pageMetadata({
    locale,
    description: getDictionary(locale).meta.homeDescription(lunchSpecialPrice, formatHours(hours.lunchSpecial, locale)),
    path: "/",
  });
}

export default async function Home() {
  const [copy, content] = await Promise.all([getPageCopy(), getSiteContent()]);
  return (
    <>
      <RestaurantSchema />
      <HomeBody {...copy} content={content} />
    </>
  );
}
