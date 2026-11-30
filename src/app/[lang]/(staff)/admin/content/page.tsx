import Link from "next/link";
import { publish, restore } from "@/app/[lang]/(staff)/admin/content/actions";
import { BackLink, Chip, Icon, Notice, Steps, Tile, type IconName } from "@/components/admin/admin-ui";
import { ctaClassName } from "@/components/ui/cta-class";
import { PageHeader } from "@/components/ui/page-header";
import { focusRing, smallButtonClasses, smallPrimaryButtonClasses } from "@/components/ui/styles";
import { requireStaff } from "@/lib/server/auth/session";
import { draftDocument, getContentState } from "@/lib/server/content/content";
import { formatTime } from "@/lib/server/format-time";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";
import { localePath } from "@/lib/i18n/locales";
import { getPersistenceConfiguration } from "@/lib/server/inquiries/persistence";

const headingClasses = "flex items-center gap-3 font-serif text-3xl text-ivory";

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
  const locale = await getLocale();
  const t = getDictionary(locale).admin;
  const p = t.content.page;
  const staff = await requireStaff(localePath(locale, "/admin/content"));
  const { notice } = await searchParams;
  const configuration = getPersistenceConfiguration();
  const state = configuration ? await getContentState(configuration, staff) : undefined;
  const back = <div className="mt-6"><BackLink href={localePath(locale, "/admin")}>{t.dashboard.title}</BackLink></div>;
  if (!state) {
    return (
      <>
        <PageHeader eyebrow={t.title} title={t.dashboard.content.title} />
        {back}
        <p role="alert" className="mt-10 flex items-center gap-2 text-ivory-muted">
          <Icon name="alert" className="size-5 text-gold" />{t.editor.unavailable}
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
  const message = typeof notice === "string" && Object.hasOwn(p.notices, notice) ? p.notices[notice] : undefined;
  const groups: { id: string; title: string; tiles: { slug: string; icon: IconName; title: string; hint: string }[] }[] = [
    // Each slug is an editing page at /admin/edit/<slug>.
    { id: "pages", title: p.groups.pages, tiles: [
      { slug: "home", icon: "globe", ...p.tiles.home },
      { slug: "about", icon: "pencil", ...p.tiles.about },
      { slug: "contact", icon: "clock", ...p.tiles.contact },
      { slug: "testimonials", icon: "pencil", ...p.tiles.testimonials },
    ] },
    { id: "menu", title: p.groups.menu, tiles: [{ slug: "menu", icon: "menu", title: p.tiles.menu,
      hint: p.menuHint(document.menuCategories.length) }] },
    { id: "banquet", title: p.groups.banquet, tiles: [{ slug: "events", icon: "banquet", title: p.tiles.events,
      hint: p.eventsHint(document.packages.length) }] },
    { id: "gallery", title: p.groups.gallery, tiles: [{ slug: "gallery", icon: "photo", title: p.tiles.gallery,
      hint: p.galleryHint(document.gallery.reduce((sum, group) => sum + group.photos.length, 0)) }] },
  ];

  return (
    <>
      <PageHeader eyebrow={t.title} title={t.dashboard.content.title} />
      {back}
      <Notice message={message} ok={typeof notice === "string" && okNotices.has(notice)} className="mt-4" />

      <section aria-labelledby="status" className="mt-6 grid gap-6 bg-ink-800 p-5 sm:p-8">
        <h2 id="status" className="sr-only">{p.status}</h2>
        {/* All steps done when what is published is also the latest draft. */}
        <Steps current={unpublished ? 1 : publication ? 3 : 0} />
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <dt><Chip tone="live" icon="globe">{p.onWebsite}</Chip></dt>
            <dd className="text-sm text-ivory">{publication
              ? <>{p.version(publication.revision)}<span className="block text-ivory-muted">{publication.by} · {formatTime(publication.at, locale)}</span></>
              : p.builtIn}</dd>
          </div>
          <div className="grid gap-2">
            <dt><Chip tone={unpublished ? "draft" : "muted"} icon="pencil">{unpublished ? p.draftNotPublished : p.draft}</Chip></dt>
            <dd className="text-sm text-ivory">{draft
              ? <>{p.version(draft.id)}{draft.id === live ? ` ${p.sameAsWebsite}` : ""}<span className="block text-ivory-muted">{draft.author} · {formatTime(draft.createdAt, locale)}</span></>
              : p.noChanges}</dd>
          </div>
        </dl>
        {draft ? (
          <div className="flex flex-wrap gap-3">
            <Link href={localePath(locale, `/admin/content/preview/${draft.id}`)} className={`gap-2 ${ctaClassName("secondary")}`}>
              <Icon name="eye" className="size-4" />{p.previewDraft}
            </Link>
            {unpublished ? (
              <PublishForm revision={unpublished.id} className={`gap-2 ${ctaClassName("primary")}`}>
                <Icon name="globe" className="size-4" />{p.publishDraft}
              </PublishForm>
            ) : null}
          </div>
        ) : null}
        {previous ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ivory/15 pt-6">
            <PublishForm revision={previous.revision} describedBy="undo-hint" className={smallButtonClasses}>
              <Icon name="undo" className="size-4" />{p.undo}
            </PublishForm>
            <p id="undo-hint" className="text-sm text-ivory-muted">{p.undoHint(previous.revision)}</p>
          </div>
        ) : publication ? (
          <p className="flex items-center gap-2 border-t border-ivory/15 pt-6 text-sm text-ivory-muted">
            <Icon name="undo" className="size-4" />{p.firstPublished}
          </p>
        ) : null}
      </section>

      {groups.map((group) => group.tiles.length ? (
        <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="mt-12 scroll-mt-8">
          <h2 id={`${group.id}-title`} className="text-xs font-semibold uppercase tracking-caps text-ivory-muted">{group.title}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.tiles.map((tile) => (
              <Tile key={tile.slug} href={localePath(locale, `/admin/edit/${tile.slug}`)} icon={tile.icon} title={tile.title} hint={tile.hint} />
            ))}
          </div>
        </section>
      ) : null)}
      <p className="mt-4 text-sm text-ivory-muted">{p.fixedNote}</p>

      <section aria-labelledby="history" className="mt-16 max-w-3xl">
        <Heading id="history" icon="history">{p.versions}</Heading>
        <p id="put-back-hint" className="mt-2 text-sm text-ivory-muted">{p.putBackHint}</p>
        {state.revisions.length === 0 ? <p className="mt-4 text-ivory-muted">{p.noVersions}</p> : (
          <ol className="mt-6 grid gap-3">
            {state.revisions.map((revision) => {
              const isLive = revision.id === live;
              return (
                <li key={revision.id} className={`flex flex-wrap items-center gap-x-4 gap-y-3 p-4 ${isLive ? "border border-gold bg-ink-800" : "bg-ink-800"}`}>
                  <div className="grid grow gap-1 text-sm">
                    <p className="flex flex-wrap items-center gap-2 text-ivory">
                      <span className="font-serif text-lg">{p.version(revision.id)}</span>
                      {isLive ? <Chip tone="live" icon="globe">{p.onWebsite}</Chip> : null}
                      {revision.id === draft?.id && !isLive ? <Chip tone="draft" icon="pencil">{p.draft}</Chip> : null}
                    </p>
                    <p className="text-ivory-muted">{revision.author} · {formatTime(revision.createdAt, locale)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={localePath(locale, `/admin/content/preview/${revision.id}`)} className={smallButtonClasses}>
                      <Icon name="eye" className="size-4" />{p.preview}<span className="sr-only">: {p.versionOf(revision.id)}</span>
                    </Link>
                    {!isLive ? (
                      <PublishForm revision={revision.id} describedBy="put-back-hint"
                        className={smallPrimaryButtonClasses}>
                        <Icon name="globe" className="size-4" />{p.putOnWebsite}<span className="sr-only">: {p.versionOf(revision.id)}</span>
                      </PublishForm>
                    ) : null}
                    {revision.id !== draft?.id ? (
                      <form action={restore}>
                        <input type="hidden" name="revision" value={revision.id} />
                        <input type="hidden" name="base" value={draft?.id ?? ""} />
                        <button type="submit" className={smallButtonClasses}>
                          <Icon name="copy" className="size-4" />{p.editFrom}<span className="sr-only">: {p.versionOf(revision.id)}</span>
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
              <Icon name="history" className="size-4" />{p.history}
            </summary>
            <ol className="mt-3 grid gap-2 text-ivory-muted">
              {state.publications.map((entry, i) => (
                <li key={i}>{p.historyLine(formatTime(entry.at, locale), entry.revision, entry.by)}</li>
              ))}
            </ol>
          </details>
        ) : null}
      </section>
    </>
  );
}
