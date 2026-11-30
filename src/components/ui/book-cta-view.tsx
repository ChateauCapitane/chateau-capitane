import { ctaClassName, type CtaVariant } from "@/components/ui/cta-class";
import { site } from "@/lib/data/site";
import { getDictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locales";

export type BookCtaProps = { variant?: CtaVariant; className?: string };

/** BookCta for a given language; also renders in client components (the staff page editor). */
export function BookCtaView({ variant = "primary", className = "", locale }: BookCtaProps & { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <a
      href={site.reservationUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`${ctaClassName(variant)} ${className}`}
    >
      {t.cta.bookNow}
      <span className="sr-only">{t.cta.bookSr}</span>
    </a>
  );
}
