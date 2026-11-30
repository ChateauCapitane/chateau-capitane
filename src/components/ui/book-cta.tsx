import { BookCtaView, type BookCtaProps } from "@/components/ui/book-cta-view";
import { getLocale } from "@/lib/i18n/get-locale";

export async function BookCta(props: BookCtaProps) {
  return <BookCtaView {...props} locale={await getLocale()} />;
}
