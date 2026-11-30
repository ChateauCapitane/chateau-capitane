import { getPageCopy } from "@/components/layout/page-copy";
import { PrivateEventsBody } from "@/components/private-events/private-events-body";
import type { BanquetTier } from "@/lib/data/private-events";

export { priceRange } from "@/components/private-events/private-events-body";

/** The private events page body; also rendered by the staff preview with draft content. */
export async function PrivateEventsView({ tiers }: { tiers: BanquetTier[] }) {
  return <PrivateEventsBody tiers={tiers} {...await getPageCopy()} />;
}
