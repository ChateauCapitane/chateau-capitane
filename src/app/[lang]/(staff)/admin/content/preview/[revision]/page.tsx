import Link from "next/link";
import { notFound } from "next/navigation";
import { GalleryView } from "@/components/gallery/gallery-view";
import { MenuView } from "@/components/menu/menu-view";
import { PrivateEventsView } from "@/components/private-events/private-events-view";
import { BackLink, Chip, Icon, Steps } from "@/components/admin/admin-ui";
import { PageHeader } from "@/components/ui/page-header";
import { focusRing } from "@/components/ui/styles";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";
import { localePath } from "@/lib/i18n/locales";
import { requireStaff } from "@/lib/server/auth/session";
import { getRevision } from "@/lib/server/content/content";
import { ContentError, toSiteContent, validateDocument } from "@/lib/server/content/document";
import { formatHours } from "@/lib/data/site";
import { getPersistenceConfiguration } from "@/lib/server/inquiries/persistence";


/** Staff-only preview of any saved version, using the same page bodies as the public site. */
export default async function PreviewPage({ params, searchParams }: PageProps<"/[lang]/admin/content/preview/[revision]">) {
  const { revision } = await params;
  if (!/^\d{1,15}$/.test(revision)) notFound();
  const locale = await getLocale();
  const t = getDictionary(locale).admin.preview;
  const base = localePath(locale, `/admin/content/preview/${revision}`);
  const staff = await requireStaff(base);
  const { view } = await searchParams;
  const configuration = getPersistenceConfiguration();
  const stored = configuration ? await getRevision(configuration, staff, Number(revision)) : undefined;
  if (stored === null) notFound();
  let content;
  try { content = stored ? toSiteContent(validateDocument(stored.document)) : undefined; }
  catch (error) { if (!(error instanceof ContentError)) throw error; }
  const tabs = (["menu", "events", "gallery", "hours"] as const).map((id) => ({ id, label: t.tabs[id] }));
  const current = tabs.some((tab) => tab.id === view) ? view : "menu";

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.version(revision)} />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <BackLink href={localePath(locale, "/admin/content")}>{t.back}</BackLink>
        <Chip tone="draft" icon="eye">{t.chip}</Chip>
      </div>
      <div className="mt-6 grid gap-2">
        <Steps current={1} />
        <p className="text-sm text-ivory-muted">{t.hint}</p>
      </div>
      <nav aria-label={t.nav} className="mt-8 flex flex-wrap gap-2 text-sm">
        {tabs.map((tab) => (
          <Link key={tab.id} href={`${base}?view=${tab.id}`}
            aria-current={tab.id === current ? "page" : undefined}
            className={`inline-flex min-h-11 items-center border border-ivory/30 px-4 text-ivory-muted hover:border-gold hover:text-gold-bright aria-[current=page]:border-gold aria-[current=page]:bg-gold aria-[current=page]:text-ink-950 ${focusRing}`}>
            {tab.label}
          </Link>
        ))}
      </nav>
      {!content ? (
        <p role="alert" className="mt-10 flex items-center gap-2 text-ivory-muted">
          <Icon name="alert" className="size-5 text-gold" />{stored ? t.invalid : t.unavailable}
        </p>
      ) : (
        <div className="mt-6 border border-dashed border-gold/50">
          {current === "menu" ? <MenuView content={content} />
            : current === "events" ? <PrivateEventsView tiers={content.packages} />
              : current === "gallery" ? (
                // Staff-only copies of the photos, so unpublished uploads can be previewed.
                <GalleryView groups={content.gallery.map((group) => ({ ...group, photos: group.photos.map((photo) => (
                  { ...photo, src: photo.src?.replace(/^\/media\//, "/admin/media/") })) }))} />
              ) : (
                <dl className="grid gap-4 p-6 text-ivory sm:grid-cols-[11rem_1fr]">
                  <dt className="text-xs font-semibold uppercase tracking-caps text-ivory-muted sm:pt-1">{t.dining}</dt>
                  <dd>{formatHours(content.hours.dining, locale)}</dd>
                  <dt className="text-xs font-semibold uppercase tracking-caps text-ivory-muted sm:pt-1">{t.lunch}</dt>
                  <dd>{formatHours(content.hours.lunchSpecial, locale)}, ${content.lunchSpecialPrice}</dd>
                </dl>
              )}
        </div>
      )}
    </>
  );
}
