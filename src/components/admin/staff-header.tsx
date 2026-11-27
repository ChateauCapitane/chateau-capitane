import Link from "next/link";

import { logout } from "@/app/[lang]/(staff)/admin/actions";
import { Icon } from "@/components/admin/admin-ui";
import { Container } from "@/components/layout/container";
import { LogoMark } from "@/components/ui/logo-mark";
import { focusRing, smallButtonClasses } from "@/components/ui/styles";
import { readTokens } from "@/lib/server/auth/session";

/** The staff pages' own header: no public links, so nothing prefetches a public page the staff CSP blocks.
 * Sign out shows while a session cookie is present; the pages themselves still check access. */
export async function StaffHeader() {
  const { accessToken, refreshToken } = await readTokens();
  return (
    <header className="border-b border-gold/25 bg-ink-900">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/admin" prefetch={false}
            className={`flex min-h-11 items-center gap-3 font-serif text-sm uppercase tracking-caps text-ivory ${focusRing}`}>
            <LogoMark className="h-10 w-auto shrink-0 text-gold" />
            <span>Staff</span>
          </Link>
          {accessToken || refreshToken ? (
            <form action={logout}>
              <button type="submit" className={smallButtonClasses}><Icon name="signout" className="size-4" />Sign out</button>
            </form>
          ) : null}
        </div>
      </Container>
    </header>
  );
}
