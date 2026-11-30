import "server-only";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getPersistenceConfiguration } from "../inquiries/persistence";
import { adminPrefix, isStaffHost, refreshSession, resolveStaff, safeAdminPath, signOut, type Session, type Staff } from "./staff-auth";

// Two cookie pairs, one per admin path (ADR-0009): the same session is stored twice, so the language switch keeps
// the sign-in. A cookie with Path=/admin is not sent to /ru/admin and the reverse; neither reaches a public page.
export const ACCESS = "cc_staff_access";
export const REFRESH = "cc_staff_refresh";
export const ACCESS_RU = "cc_staff_access_ru";
export const REFRESH_RU = "cc_staff_refresh_ru";
export const COOKIE_PATHS = Object.freeze({ en: "/admin", ru: "/ru/admin" });
const PAIRS = [[ACCESS, REFRESH, COOKIE_PATHS.en], [ACCESS_RU, REFRESH_RU, COOKIE_PATHS.ru]] as const;
/** Sign-in lasts while staff are active: each hourly renewal extends it; 12 idle hours ends it. */
const IDLE_SECONDS = 12 * 60 * 60;
// httpOnly: no page script can read the tokens. Path /admin: never sent with public page requests. No Domain
// attribute: host-only, so the staff host's cookies never reach the public host. With ADMIN_HOST set (ADR-0005)
// they are also SameSite=Strict, so requests started from the public site carry none.
const options = (path: string) => ({ httpOnly: true, sameSite: process.env.ADMIN_HOST?.trim() ? "strict" as const : "lax" as const,
  path, secure: process.env.NODE_ENV === "production" });

/** The language prefix of the admin page a Server Function was called from (its Referer), "" for English.
 * It only chooses which same-site admin path to redirect to; it grants nothing. */
export async function staffPrefix(): Promise<"/ru" | ""> {
  const referer = (await headers()).get("referer");
  try { return adminPrefix(referer ? new URL(referer).pathname : null); } catch { return ""; }
}

/** Server Functions and Route Handlers only (Next.js cannot set cookies while rendering). */
export async function saveSession(session: Session) {
  const jar = await cookies();
  // Expires a minute before the token so a present cookie is never a just-expired token.
  for (const [access, refresh, path] of PAIRS) {
    jar.set(access, session.accessToken, { ...options(path), maxAge: session.expiresIn - 60 });
    jar.set(refresh, session.refreshToken, { ...options(path), maxAge: IDLE_SECONDS });
  }
}

export async function clearSession() {
  const jar = await cookies();
  for (const [access, refresh, path] of PAIRS) {
    jar.delete({ name: access, ...options(path) });
    jar.delete({ name: refresh, ...options(path) });
  }
}

/** Revokes the session at Supabase (best effort) and clears the cookies. Uses the refresh token when
 * present, so it works even after the short-lived access cookie has expired or been rejected.
 * Server Functions and Route Handlers only.
 */
export async function endSession() {
  const configuration = getPersistenceConfiguration();
  const { accessToken, refreshToken } = await readTokens();
  if (configuration) {
    const renewed = refreshToken ? await refreshSession(configuration, refreshToken) : undefined;
    const token = renewed?.kind === "ok" ? renewed.value.accessToken : accessToken;
    if (token) await signOut(configuration, token);
  }
  await clearSession();
}

export async function readTokens() {
  const jar = await cookies();
  // The browser sends only the pair whose Path matches the page.
  return { accessToken: (jar.get(ACCESS) ?? jar.get(ACCESS_RU))?.value, refreshToken: (jar.get(REFRESH) ?? jar.get(REFRESH_RU))?.value };
}

/** Every admin page and Server Function calls this first. Returns the current staff member or redirects:
 * expired access → /admin/refresh (renews, then returns to `returnTo`); revoked, signed-out or
 * non-staff → /admin/refresh?end=1 (revokes and clears cookies, then /admin/login).
 * Membership is re-read on every call.
 */
export async function requireStaff(returnTo: string): Promise<Staff> {
  // Route handlers and Server Actions too, not only the proxy path check (ADR-0005).
  if (!isStaffHost((await headers()).get("host"))) notFound();
  // Read cookies first: this marks the page as per-request, so it is never prerendered at build time.
  const { accessToken, refreshToken } = await readTokens();
  const p = adminPrefix(returnTo);
  const configuration = getPersistenceConfiguration();
  if (!configuration) redirect(`${p}/admin/login?reason=unavailable`);
  if (!accessToken) {
    redirect(refreshToken ? `${p}/admin/refresh?next=${encodeURIComponent(safeAdminPath(returnTo))}` : `${p}/admin/login`);
  }
  const result = await resolveStaff(configuration, accessToken);
  if (result.kind === "ok") return result.value;
  // Rendering cannot clear cookies, so a route handler ends the session.
  redirect(result.kind === "unavailable" ? `${p}/admin/login?reason=unavailable` : `${p}/admin/refresh?end=1`);
}
