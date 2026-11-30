import { CallCtaView, type CallCtaProps } from "@/components/ui/call-cta-view";
import { getLocale } from "@/lib/i18n/get-locale";

/**
 * Shared phone option for enquiries and banquet bookings.
 */
export async function CallCta(props: CallCtaProps) {
  return <CallCtaView {...props} locale={await getLocale()} />;
}
