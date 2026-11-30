import { AddButton, field, type AddText } from "@/components/admin/page-editor/fields";
import { MenuItem } from "@/components/menu/menu-item";
import type { MenuCategory } from "@/lib/data/menu";
import type { Locale } from "@/lib/i18n/locales";

/** Sits in a `divide-y` list, so its padding sets the space either side of each rule.
 * `path` (editor only): this section in ContentDocument, e.g. `menuCategories.2`. */
export function MenuSection({ category, translate, editable, add, path = "" }: { category: MenuCategory; translate: (text: string) => string; editable?: Locale; add?: AddText; path?: string }) {
  return (
    <section
      id={category.id}
      className="scroll-mt-16 py-12 first:pt-0 lg:scroll-mt-4"
    >
      <h2 {...field(editable, `${path}.name`, category.name)} className="font-serif text-3xl leading-tight tracking-tight text-ivory sm:text-4xl">
        {translate(category.name)}
      </h2>
      {category.description ? (
        <p {...field(editable, `${path}.description`, category.description)} className="mt-3 max-w-prose leading-7 text-ivory-muted">
          {translate(category.description)}
        </p>
      ) : null}
      <ul className="mt-8 gap-x-12 md:columns-2">
        {category.items.map((item, index) => (
          <MenuItem key={editable ? index : `${category.id}-${item.name}`} item={item} translate={translate} add={add}
            editable={editable} path={`${path}.items.${index}`} />
        ))}
      </ul>
      <AddButton editable={editable} add={add} label="dish" list={`${path}.items`} className="mt-4" />
    </section>
  );
}
