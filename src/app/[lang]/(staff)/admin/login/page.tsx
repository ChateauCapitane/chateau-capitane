import { LoginForm } from "@/components/admin/auth-forms";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";

export default async function LoginPage({ searchParams }: PageProps<"/[lang]/admin/login">) {
  const { reason } = await searchParams;
  const t = getDictionary(await getLocale()).admin;
  const reasons: Record<string, string> = t.login.reasons;
  return (
    <div className="mx-auto w-full max-w-md border border-gold/25 bg-ink-900 p-6 sm:p-10 md:mt-6">
      <PageHeader eyebrow={t.title} title={t.login.title}
        intro={(typeof reason === "string" && Object.hasOwn(reasons, reason) && reasons[reason]) || t.login.intro} />
      <div className="mt-10"><LoginForm text={t.form} /></div>
    </div>
  );
}
