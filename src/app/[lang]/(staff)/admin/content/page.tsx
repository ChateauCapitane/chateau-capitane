import Link from "next/link";
import { publish, restore } from "@/app/[lang]/(staff)/admin/content/actions";
import { BackLink, Chip, Icon, Notice, Steps, Tile, type IconName } from "@/components/admin/admin-ui";
import { ctaClassName } from "@/components/ui/cta-class";
import { PageHeader } from "@/components/ui/page-header";
import { focusRing, smallButtonClasses, smallPrimaryButtonClasses } from "@/components/ui/styles";
import { requireStaff } from "@/lib/server/auth/session";
import { draftDocument, getContentState } from "@/lib/server/content/content";
import { formatTime } from "@/lib/server/format-time";
import { getPersistenceConfiguration } from "@/lib/server/inquiries/persistence";

const headingClasses = "flex items-center gap-3 font-serif text-3xl text-ivory";

const notices: Record<string, string> = {
  saved: "Draft saved. It is not on the website until you publish it.",
  published: "Published. The website shows it from the next page load.",
  restored: "That version is now the draft. Publish it when ready.",
  stale: "Someone else saved changes first. Nothing was changed; check the draft below.",
  invalid: "That version does not pass the current checks, so it cannot be used. Edit the draft instead.",
  "not-found": "That version no longer exists.",
  unavailable: "That could not be done right now. Please try again shortly.",
};
const okNotices = new Set(["saved", "published", "restored"]);

function Heading({ id, icon, children }: { id: string; icon: IconName; children: string }) {
  return <h2 id={id} className={headingClasses}><Icon name={icon} className="size-6 text-gold" />{children}</h2>;
}

/** Posts one revision to the existing publish action, which makes any saved version live. */
function PublishForm({ revision, className, describedBy, children }: { revision: number; className: string; describedBy?: string; children: React.ReactNode }) {
  return (
    <form action={publish}>
      <input type="hidden" name="revision" value={revision} />
      <button type="submit" className={className} aria-describedby={describedBy}>{children}</button>
    </form>
  );
}

export default async function ContentPage({ searchParams }: PageProps<"/[lang]/admin/content">) {
  const staff = await requireStaff("/admin/content");
  const { notice } = await searchParams;
  const configuration = getPersistenceConfiguration();
  const state = configuration ? await getContentState(configuration, staff) : undefined;
  const back = <div className="mt-6"><BackLink href="/admin">Dashboard</BackLink></div>;
  if (!state) {
    return (
      <>
        <PageHeader eyebrow="Staff" title="Website content" />
        {back}
        <p role="alert" className="mt-10 flex items-center gap-2 text-ivory-muted">
          <Icon name="alert" className="size-5 text-gold" />Content editing is unavailable right now. Please try again shortly.
        </p>
      </>
    );
  }
  const document = draftDocument(state);
  const draft = state.draft;
  const live = state.publishedId;
  const publication = state.publications[0];
  // The version that was on the website before the latest publish, if it was a saved version.
  const previous = state.publications.slice(1).find((entry) => entry.revision !== live);
  const unpublished = draft && draft.id !== live ? draft : undefined;
  const message = typeof notice === "string" && Object.hasOwn(notices, notice) ? notices[notice] : undefined;
  const groups: { id: string; title: string; tiles: { slug: string; icon: IconName; title: string; hint: string }[] }[] = [
    { id: "menu", title: "Menu and hours", tiles: [
      { slug: "hours", icon: "clock", title: "Hours and lunch special", hint: "Opening hours, lunch, policies" },
      ...document.menuCategories.map((category) => ({
        slug: `menu-${category.id}`, icon: "menu" as const, title: category.name, hint: `${category.items.length} dishes` })),
    ] },
    { id: "banquet", title: "Banquet packages", tiles: document.packages.map((tier) => ({
      slug: `package-${tier.id}`, icon: "banquet" as const, title: tier.name, hint: `$${tier.pricePerPersonCents / 100} per person` })) },
    { id: "gallery", title: "Gallery", tiles: document.gallery.map((group) => ({
      slug: `gallery-${group.id}`, icon: "photo" as const, title: group.name, hint: `${group.photos.length} photos` })) },
  ];

  return (
    <>
      <PageHeader eyebrow="Staff" title="Website content" />
      {back}
      <Notice message={message} ok={typeof notice === "string" && okNotices.has(notice)} className="mt-4" />

      <section aria-labelledby="status" className="mt-6 grid gap-6 bg-ink-800 p-5 sm:p-8">
        <h2 id="status" className="sr-only">Status</h2>
        {/* All steps done when what is published is also the latest draft. */}
        <Steps current={unpublished ? 1 : publication ? 3 : 0} />
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <dt><Chip tone="live" icon="globe">On the website</Chip></dt>
            <dd className="text-sm text-ivory">{publication
              ? <>Version {publication.revision}<span className="block text-ivory-muted">{publication.by} · {formatTime(publication.at)}</span></>
              : "The original built-in content"}</dd>
          </div>
          <div className="grid gap-2">
            <dt><Chip tone={unpublished ? "draft" : "muted"} icon="pencil">{unpublished ? "Draft, not published" : "Draft"}</Chip></dt>
            <dd className="text-sm text-ivory">{draft
              ? <>Version {draft.id}{draft.id === live ? " (same as the website)" : ""}<span className="block text-ivory-muted">{draft.author} · {formatTime(draft.createdAt)}</span></>
              : "No changes yet"}</dd>
          </div>
        </dl>
        {draft ? (
          <div className="flex flex-wrap gap-3">
            <Link href={`/admin/content/preview/${draft.id}`} className={`gap-2 ${ctaClassName("secondary")}`}>
              <Icon name="eye" className="size-4" />Preview draft
            </Link>
            {unpublished ? (
              <PublishForm revision={unpublished.id} className={`gap-2 ${ctaClassName("primary")}`}>
                <Icon name="globe" className="size-4" />Publish draft
              </PublishForm>
            ) : null}
          </div>
        ) : null}
        {previous ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ivory/15 pt-6">
            <PublishForm revision={previous.revision} describedBy="undo-hint" className={smallButtonClasses}>
              <Icon name="undo" className="size-4" />Undo last publish
            </PublishForm>
            <p id="undo-hint" className="text-sm text-ivory-muted">Puts version {previous.revision} back on the website.</p>
          </div>
        ) : publication ? (
          <p className="flex items-center gap-2 border-t border-ivory/15 pt-6 text-sm text-ivory-muted">
            <Icon name="undo" className="size-4" />This is the first published version. To change it, edit and publish again.
          </p>
        ) : null}
      </section>

      {groups.map((group) => group.tiles.length ? (
        <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="mt-12 scroll-mt-8">
          <h2 id={`${group.id}-title`} className="text-xs font-semibold uppercase tracking-caps text-ivory-muted">{group.title}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.tiles.map((tile) => (
              <Tile key={tile.slug} href={`/admin/content/${tile.slug}`} icon={tile.icon} title={tile.title} hint={tile.hint} />
            ))}
          </div>
        </section>
      ) : null)}
      <p className="mt-4 text-sm text-ivory-muted">Phone, OpenTable link and lunch rules (three courses, beverages not included) are fixed.</p>

      <section aria-labelledby="history" className="mt-16 max-w-3xl">
        <Heading id="history" icon="history">Versions</Heading>
        <p id="put-back-hint" className="mt-2 text-sm text-ivory-muted">Put on website: guests see that version from the next page load.</p>
        {state.revisions.length === 0 ? <p className="mt-4 text-ivory-muted">No saved versions yet.</p> : (
          <ol className="mt-6 grid gap-3">
            {state.revisions.map((revision) => {
              const isLive = revision.id === live;
              return (
                <li key={revision.id} className={`flex flex-wrap items-center gap-x-4 gap-y-3 p-4 ${isLive ? "border border-gold bg-ink-800" : "bg-ink-800"}`}>
                  <div className="grid grow gap-1 text-sm">
                    <p className="flex flex-wrap items-center gap-2 text-ivory">
                      <span className="font-serif text-lg">Version {revision.id}</span>
                      {isLive ? <Chip tone="live" icon="globe">On the website</Chip> : null}
                      {revision.id === draft?.id && !isLive ? <Chip tone="draft" icon="pencil">Draft</Chip> : null}
                    </p>
                    <p className="text-ivory-muted">{revision.author} · {formatTime(revision.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/content/preview/${revision.id}`} className={smallButtonClasses}>
                      <Icon name="eye" className="size-4" />Preview<span className="sr-only"> version {revision.id}</span>
                    </Link>
                    {!isLive ? (
                      <PublishForm revision={revision.id} describedBy="put-back-hint"
                        className={smallPrimaryButtonClasses}>
                        <Icon name="globe" className="size-4" />Put on website<span className="sr-only">: version {revision.id}</span>
                      </PublishForm>
                    ) : null}
                    {revision.id !== draft?.id ? (
                      <form action={restore}>
                        <input type="hidden" name="revision" value={revision.id} />
                        <input type="hidden" name="base" value={draft?.id ?? ""} />
                        <button type="submit" className={smallButtonClasses}>
                          <Icon name="copy" className="size-4" />Edit from this version<span className="sr-only">: version {revision.id}</span>
                        </button>
                      </form>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        {state.publications.length ? (
          <details className="mt-8 text-sm">
            <summary className={`inline-flex min-h-11 cursor-pointer items-center gap-2 text-ivory-muted hover:text-gold-bright ${focusRing}`}>
              <Icon name="history" className="size-4" />Publishing history
            </summary>
            <ol className="mt-3 grid gap-2 text-ivory-muted">
              {state.publications.map((entry, i) => (
                <li key={i}>{formatTime(entry.at)} · version {entry.revision} published by {entry.by}</li>
              ))}
            </ol>
          </details>
        ) : null}
      </section>
    </>
  );
}
