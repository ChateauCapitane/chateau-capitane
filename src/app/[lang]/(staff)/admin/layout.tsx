import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";

/** Staff pages are never indexed, in either language (ADR-0005, ADR-0009). */
export async function generateMetadata(): Promise<Metadata> {
  return { title: getDictionary(await getLocale()).admin.title, robots: { index: false, follow: false } };
}

/** Layouts do not re-run on every navigation, so each admin page and action checks access itself. */
export default function AdminLayout({ children }: LayoutProps<"/[lang]/admin">) {
  return <Container className="pb-20 pt-14 md:pb-28 md:pt-20">{children}</Container>;
}
