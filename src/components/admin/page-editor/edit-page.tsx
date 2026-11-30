import { BackLink, Icon } from "@/components/admin/admin-ui";
import { PageEditor, type EditablePage } from "@/components/admin/page-editor/page-editor";
import { PageHeader } from "@/components/ui/page-header";
import { requireStaff } from "@/lib/server/auth/session";
import { draftDocument, getContentState } from "@/lib/server/content/content";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";
import { localePath } from "@/lib/i18n/locales";
import { getPersistenceConfiguration } from "@/lib/server/inquiries/persistence";

/** One staff editing page: checks access, loads the working draft (or the built-in content) and its revision id. */
export async function EditPage({ page }: { page: EditablePage }) {
  const locale = await getLocale();
  const t = getDictionary(locale).admin;
  const staff = await requireStaff(localePath(locale, `/admin/edit/${page}`));
  const configuration = getPersistenceConfiguration();
  const state = configuration ? await getContentState(configuration, staff) : undefined;
  return (
    <>
      <PageHeader eyebrow={t.editor.eyebrow} title={t.editor.pages[page]} />
      <div className="mt-6"><BackLink href={localePath(locale, "/admin/content")}>{t.dashboard.content.title}</BackLink></div>
      {state ? <PageEditor page={page} document={draftDocument(state)} base={state.draft?.id ?? null} text={t.editor} photoText={t.photoInput} /> : (
        <p role="alert" className="mt-10 flex items-center gap-2 text-ivory-muted">
          <Icon name="alert" className="size-5 text-gold" />{t.editor.unavailable}
        </p>
      )}
    </>
  );
}
