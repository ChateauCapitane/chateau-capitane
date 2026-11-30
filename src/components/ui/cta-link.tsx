import { CtaLinkView, type CtaLinkProps } from "@/components/ui/cta-link-view";
import { getLocale } from "@/lib/i18n/get-locale";

export async function CtaLink(props: CtaLinkProps) {
  return <CtaLinkView {...props} locale={await getLocale()} />;
}
