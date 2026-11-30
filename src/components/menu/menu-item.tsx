import { field, type AddText } from "@/components/admin/page-editor/fields";
import { Leader } from "@/components/ui/leader";
import type { MenuItem as MenuItemData } from "@/lib/data/menu";
import type { Locale } from "@/lib/i18n/locales";

function formatAmount(price: number): string {
  return Number.isInteger(price) ? `$${price}` : `$${price.toFixed(2)}`;
}

/** `path` (editor only): this dish in ContentDocument, e.g. `menuCategories.2.items.5`. */
export function MenuItem({ item, translate, editable, add, path = "" }: { item: MenuItemData; translate: (text: string) => string; editable?: Locale; add?: AddText; path?: string }) {
  return (
    <li className="break-inside-avoid-column py-3">
      <div className="flex items-end gap-3">
        <p {...field(editable, `${path}.name`, item.name)} className="font-serif text-lg leading-7 text-ivory">{translate(item.name)}</p>
        <Leader />
        <p {...field(editable, `${path}.priceCents`, [item.price !== undefined ? formatAmount(item.price) : "", item.priceNote ?? ""].join(" ").trim())} className="shrink-0 leading-7 tabular-nums text-ivory">
          {item.price !== undefined ? formatAmount(item.price) : null}
          {item.priceNote ? (
            <span className="ml-1.5 text-sm text-ivory-muted">
              {translate(item.priceNote)}
            </span>
          ) : null}
          {editable === "en" && add && item.price === undefined && !item.priceNote ? <span className="text-sm italic text-ivory-muted">{add.price}</span> : null}
        </p>
      </div>
      {item.description ? (
        <p {...field(editable, `${path}.description`, item.description)} className="mt-1 text-sm leading-6 text-ivory-muted">
          {translate(item.description)}
        </p>
      ) : null}
    </li>
  );
}
