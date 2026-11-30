import { SetPasswordForm } from "@/components/admin/auth-forms";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";

/** Target of the invitation and password-reset emails (see supabase/README.md, "Staff access").
 * Opening it changes nothing; the token is spent only when the form is submitted.
 */
export default async function ConfirmPage({ searchParams }: PageProps<"/[lang]/admin/confirm">) {
  const { type, token_hash: tokenHash } = await searchParams;
  const t = getDictionary(await getLocale()).admin;
  const valid = (type === "invite" || type === "recovery") && typeof tokenHash === "string";
  return (
    <>
      <PageHeader eyebrow={t.title} title={type === "recovery" ? t.confirm.resetTitle : t.confirm.welcomeTitle}
        intro={valid ? t.confirm.introValid : t.confirm.introInvalid} />
      {valid ? <div className="mt-10"><SetPasswordForm type={type} tokenHash={tokenHash} text={t.form} /></div> : null}
    </>
  );
}
