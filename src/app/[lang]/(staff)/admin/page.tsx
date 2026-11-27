import { Chip, Icon, Tile } from "@/components/admin/admin-ui";
import { PageHeader } from "@/components/ui/page-header";
import { requireStaff } from "@/lib/server/auth/session";
import { getMonthlySummary } from "@/lib/server/click-summary";
import { getContentState } from "@/lib/server/content/content";
import { getPersistenceConfiguration } from "@/lib/server/inquiries/persistence";

export default async function AdminPage() {
  const staff = await requireStaff("/admin");
  const configuration = getPersistenceConfiguration();
  const [months, content] = configuration
    ? await Promise.all([getMonthlySummary(configuration, staff), getContentState(configuration, staff)])
    : [undefined, undefined];
  const unpublished = content?.draft && content.draft.id !== content.publishedId;
  const status = content ? (
    <>
      <Chip tone="live" icon="globe">{content.publishedId ? `Live: version ${content.publishedId}` : "Live: built-in"}</Chip>
      {unpublished ? <Chip tone="draft" icon="pencil">Draft not published</Chip> : null}
    </>
  ) : null;

  return (
    <>
      <PageHeader eyebrow="Staff" title="Dashboard" />
      <p className="mt-6 text-sm text-ivory-muted">Signed in as {staff.email || "staff member"} ({staff.role})</p>

      <h2 className="sr-only">Areas</h2>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Tile href="/admin/content" icon="pencil" title="Website content" hint="Edit, preview, publish or undo.">{status}</Tile>
        <Tile href="/admin/content#menu" icon="menu" title="Menu and hours" hint="Dishes, prices, lunch special." />
        <Tile href="/admin/content#banquet" icon="banquet" title="Banquet packages" hint="Courses and price per person." />
        <Tile href="/admin/content#gallery" icon="photo" title="Gallery" hint="Add or replace photos." />
        {staff.role === "owner" ? <Tile href="/admin/security" icon="shield" title="Security" hint="Signs of attacks, blocks." /> : null}
        <Tile href="#activity" icon="chart" title="Guest taps" hint="Book now and Call, by month." />
      </div>

      <section aria-labelledby="activity" className="mt-16 max-w-3xl scroll-mt-8">
        <h2 id="activity" className="flex items-center gap-3 font-serif text-3xl text-ivory">
          <Icon name="chart" className="size-6 text-gold" />Guest taps by month
        </h2>
        <p className="mt-2 text-sm text-ivory-muted">Taps on the website buttons, not completed bookings or calls. New York time.</p>
        {months?.length === 0 ? (
          <p className="mt-6 text-sm text-ivory-muted">No taps recorded yet.</p>
        ) : months ? (
          <div className="mt-6 overflow-x-auto bg-ink-800 px-5 py-3">
            <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gold/30 text-ivory-muted">
                  <th scope="col" className="py-2 pr-4 font-medium">Month</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Book now (EN / RU)</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Call (EN / RU)</th>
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
          <p className="mt-6 flex items-center gap-2 text-sm"><Icon name="alert" className="size-4 text-gold" />The monthly counts are unavailable right now.</p>
        )}
      </section>
    </>
  );
}
