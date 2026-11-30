"use server";

import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { site } from "@/lib/data/site";
import { getDictionary } from "@/lib/i18n/dictionary";
import { endSession, saveSession, staffPrefix } from "@/lib/server/auth/session";
import {
  checkLoginLimit, isStaffHost, passwordProblem, resolveStaff, signInWithPassword, signOut, updatePassword, verifyEmailLink,
  type Session,
} from "@/lib/server/auth/staff-auth";
import { getPersistenceConfiguration, type Configuration } from "@/lib/server/inquiries/persistence";
import { liveSecurity } from "@/lib/server/security/record";

// Server Functions are public POST endpoints. Next.js rejects calls whose Origin differs from the host (CSRF).
export type FormState = { error: string } | undefined;

/** Messages and redirects follow the language of the page the form was sent from (ADR-0009). */
async function language() {
  const prefix = await staffPrefix();
  const t = getDictionary(prefix ? "ru" : "en").admin.auth;
  return { prefix, t, unavailable: () => t.unavailable(site.phone.display) };
}

const field = (form: FormData, name: string, max: number) => {
  const value = form.get(name);
  return typeof value === "string" && value.length <= max ? value : "";
};

/** Saves the session only for current staff; anyone else is signed straight out again. */
async function admit(configuration: Configuration, session: Session, refusal: string): Promise<FormState> {
  const { prefix, unavailable } = await language();
  const staff = await resolveStaff(configuration, session.accessToken);
  if (staff.kind === "unavailable") return { error: unavailable() };
  if (staff.kind !== "ok") {
    await signOut(configuration, session.accessToken);
    // A real sign-in by someone who is not staff (ADR-0004, rule R3).
    if (staff.kind === "denied") await liveSecurity.event({ headers: await headers() }, "staff_denied", configuration);
    return { error: refusal };
  }
  await saveSession(session);
  redirect(`${prefix}/admin`);
}

/** Counts one attempt (sign-in or email link) for the client network; returns an error to show, if any. */
async function attemptLimit(configuration: Configuration): Promise<FormState> {
  const request = { headers: await headers() };
  const { t, unavailable } = await language();
  const tooMany = (seconds: number): FormState => ({ error: t.tooMany(Math.ceil(seconds / 60)) });
  // An owner-approved block (ADR-0004) gets the normal "too many attempts" reply, never a different one.
  const gate = await liveSecurity.gate(request, "login", configuration);
  if (gate.kind === "blocked") return tooMany(gate.retryAfter);
  const limit = await checkLoginLimit(request, configuration);
  if (limit.kind === "unavailable") return { error: unavailable() };
  if (limit.kind === "limited") {
    await liveSecurity.event(request, "login_limited", configuration);
    return tooMany(limit.retryAfter);
  }
}

export async function login(_state: FormState, form: FormData): Promise<FormState> {
  if (!isStaffHost((await headers()).get("host"))) notFound();
  const { t, unavailable } = await language();
  const email = field(form, "email", 254).trim();
  const password = field(form, "password", 1024);
  // One message for wrong password, unknown email and non-staff accounts, so accounts cannot be probed.
  if (!email.includes("@") || !password) return { error: t.refused };
  const configuration = getPersistenceConfiguration();
  if (!configuration) return { error: unavailable() };
  const limited = await attemptLimit(configuration);
  if (limited) return limited;
  const session = await signInWithPassword(configuration, email, password);
  if (session.kind === "invalid") {
    await liveSecurity.event({ headers: await headers() }, "login_failed", configuration);
    return { error: t.refused };
  }
  if (session.kind === "unavailable") return { error: unavailable() };
  return admit(configuration, session.value, t.refused);
}

/** Invitation and password-reset links: the email link opens a page; only this POST spends the
 * single-use token, so mail scanners that pre-open links cannot consume it.
 */
export async function setPasswordFromLink(_state: FormState, form: FormData): Promise<FormState> {
  if (!isStaffHost((await headers()).get("host"))) notFound();
  const { t, unavailable } = await language();
  const type = field(form, "type", 16);
  const tokenHash = field(form, "token_hash", 512);
  const password = field(form, "password", 1024);
  if ((type !== "invite" && type !== "recovery") || !/^[\w-]{8,512}$/.test(tokenHash)) {
    return { error: t.linkInvalid };
  }
  const problem = passwordProblem(password, field(form, "confirm", 1024),
    { short: t.passwordShort, long: t.passwordLong, mismatch: t.passwordMismatch });
  if (problem) return { error: problem };
  const configuration = getPersistenceConfiguration();
  if (!configuration) return { error: unavailable() };
  const limited = await attemptLimit(configuration);
  if (limited) return limited;
  const session = await verifyEmailLink(configuration, type, tokenHash);
  if (session.kind === "invalid") return { error: t.linkExpired };
  if (session.kind === "unavailable") return { error: unavailable() };
  const updated = await updatePassword(configuration, session.value.accessToken, password);
  if (updated.kind !== "ok") {
    await signOut(configuration, session.value.accessToken);
    return { error: updated.kind === "invalid" ? t.passwordRejected : unavailable() };
  }
  return admit(configuration, session.value, t.notStaff);
}

export async function logout(): Promise<void> {
  if (!isStaffHost((await headers()).get("host"))) notFound();
  const prefix = await staffPrefix();
  await endSession();
  redirect(`${prefix}/admin/login?reason=logged-out`);
}
