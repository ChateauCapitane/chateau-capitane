import Link from "next/link";

import { logout } from "@/app/[lang]/(staff)/admin/actions";
import { Icon } from "@/components/admin/admin-ui";
import { LanguageSwitch } from "@/components/admin/language-switch";
import { Container } from "@/components/layout/container";
import { LogoMark } from "@/components/ui/logo-mark";
import { focusRing, smallButtonClasses } from "@/components/ui/styles";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";
import { localePath } from "@/lib/i18n/locales";
import { readTokens } from "@/lib/server/auth/session";

/** The staff pages' own header: no public links, so nothing prefetches a public page the staff CSP blocks.
 * Sign out shows while a session cookie is present; the pages themselves still check access. */
export async function StaffHeader() {
  const { accessToken, refreshToken } = await readTokens();
  const locale = await getLocale();
  const t = getDictionary(locale).admin;
  return (
    <header className="border-b border-gold/25 bg-ink-900">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href={localePath(locale, "/admin")} prefetch={false}
            className={`flex min-h-11 items-center gap-3 font-serif text-sm uppercase tracking-caps text-ivory ${focusRing}`}>
            <LogoMark className="h-10 w-auto shrink-0 text-gold" />
            <span>{t.title}</span>
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSwitch current={locale} label={t.header.language} />
            {accessToken || refreshToken ? (
              <form action={logout}>
                <button type="submit" className={smallButtonClasses}><Icon name="signout" className="size-4" />{t.header.signOut}</button>
              </form>
            ) : null}
          </div>
        </div>
      </Container>
    </header>
  );
}
