import type { CtaVariant } from "@/components/ui/cta-class";
import { CtaLinkView } from "@/components/ui/cta-link-view";
import { site } from "@/lib/data/site";
import { getDictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locales";

export type CallCtaProps = { variant?: CtaVariant; className?: string };

/** CallCta for a given language; also renders in client components (the staff page editor). */
export function CallCtaView({ variant = "primary", className = "", locale }: CallCtaProps & { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <CtaLinkView href={site.phone.href} variant={variant} className={className} locale={locale}>
      {t.cta.call(site.phone.display)}
    </CtaLinkView>
  );
}
