import { Chip, Icon, Tile } from "@/components/admin/admin-ui";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";
import { localePath } from "@/lib/i18n/locales";
import { requireStaff } from "@/lib/server/auth/session";
import { getMonthlySummary } from "@/lib/server/click-summary";
import { getContentState } from "@/lib/server/content/content";
import { getPersistenceConfiguration } from "@/lib/server/inquiries/persistence";

export default async function AdminPage() {
  const locale = await getLocale();
  const t = getDictionary(locale).admin;
  const d = t.dashboard;
  const to = (href: string) => localePath(locale, href);
  const staff = await requireStaff(to("/admin"));
  const configuration = getPersistenceConfiguration();
  const [months, content] = configuration
    ? await Promise.all([getMonthlySummary(configuration, staff), getContentState(configuration, staff)])
    : [undefined, undefined];
  const unpublished = content?.draft && content.draft.id !== content.publishedId;
  const status = content ? (
    <>
      <Chip tone="live" icon="globe">{content.publishedId ? d.live(content.publishedId) : d.liveBuiltIn}</Chip>
      {unpublished ? <Chip tone="draft" icon="pencil">{d.draftNotPublished}</Chip> : null}
    </>
  ) : null;

  return (
    <>
      <PageHeader eyebrow={t.title} title={d.title} />
      <p className="mt-6 text-sm text-ivory-muted">{d.signedInAs(staff.email || d.staffMember, t.roles[staff.role])}</p>

      <h2 className="sr-only">{d.areas}</h2>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Tile href={to("/admin/content")} icon="pencil" title={d.content.title} hint={d.content.hint}>{status}</Tile>
        <Tile href={to("/admin/content#menu")} icon="menu" title={d.menu.title} hint={d.menu.hint} />
        <Tile href={to("/admin/content#banquet")} icon="banquet" title={d.banquet.title} hint={d.banquet.hint} />
        <Tile href={to("/admin/content#gallery")} icon="photo" title={d.gallery.title} hint={d.gallery.hint} />
        {staff.role === "owner" ? <Tile href={to("/admin/security")} icon="shield" title={d.security.title} hint={d.security.hint} /> : null}
        <Tile href="#activity" icon="chart" title={d.taps.title} hint={d.taps.hint} />
      </div>

      <section aria-labelledby="activity" className="mt-16 max-w-3xl scroll-mt-8">
        <h2 id="activity" className="flex items-center gap-3 font-serif text-3xl text-ivory">
          <Icon name="chart" className="size-6 text-gold" />{d.tapsTitle}
        </h2>
        <p className="mt-2 text-sm text-ivory-muted">{d.tapsNote}</p>
        {months?.length === 0 ? (
          <p className="mt-6 text-sm text-ivory-muted">{d.none}</p>
        ) : months ? (
          <div className="mt-6 overflow-x-auto bg-ink-800 px-5 py-3">
            <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gold/30 text-ivory-muted">
                  <th scope="col" className="py-2 pr-4 font-medium">{d.month}</th>
                  <th scope="col" className="py-2 pr-4 font-medium">{d.bookNow}</th>
                  <th scope="col" className="py-2 pr-4 font-medium">{d.call}</th>
                </tr>
              </thead>
              <tbody>
                {months.map((row) => (
                  <tr key={row.month} className="border-b border-gold/10 last:border-0">
                    <th scope="row" className="py-2 pr-4 font-medium">{row.month}</th>
                    <td className="py-2 pr-4 tabular-nums">{row.bookEn} / {row.bookRu}</td>
                    <td className="py-2 pr-4 tabular-nums">{row.callEn} / {row.callRu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-6 flex items-center gap-2 text-sm"><Icon name="alert" className="size-4 text-gold" />{d.tapsUnavailable}</p>
        )}
      </section>
    </>
  );
}
