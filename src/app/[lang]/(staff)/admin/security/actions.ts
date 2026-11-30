"use server";

import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { requireStaff, staffPrefix } from "@/lib/server/auth/session";
import { getPersistenceConfiguration } from "@/lib/server/inquiries/persistence";
import { createAction, INCIDENT_ID, isStatus, liftAction, setIncidentStatus } from "@/lib/server/security/incidents";
import { securitySubject } from "@/lib/server/security/record";

// Server Functions are public POST endpoints: each one re-checks that the signed-in person is the owner (the staff
// role gets a 404, and the database checks again) and validates every field. Results come back as ?notice=.
async function owner() {
  const staff = await requireStaff(`${await staffPrefix()}/admin/security`);
  if (staff.role !== "owner") notFound();
  return staff;
}
async function back(notice: string): Promise<never> {
  redirect(`${await staffPrefix()}/admin/security?notice=${notice}`);
}
const text = (form: FormData, name: string, max: number) => {
  const value = form.get(name);
  return typeof value === "string" && value.length <= max ? value : "";
};

/** Blocks one network (from an incident's subject) for 1 to 24 hours. */
export async function takeAction(form: FormData): Promise<void> {
  const staff = await owner();
  const kind = text(form, "kind", 20), incident = text(form, "incident", 32);
  const hours = Number(text(form, "hours", 3));
  if (kind !== "block_subject" || !INCIDENT_ID.test(incident) ||
      !Number.isInteger(hours) || hours < 1 || hours > 24) return back("invalid");
  const configuration = getPersistenceConfiguration();
  if (!configuration) return back("unavailable");
  const result = await createAction(configuration, staff, {
    kind: kind as "block_subject", incident, hours,
    subject: text(form, "subject", 64),
    actorSubject: securitySubject({ headers: await headers() }, configuration),
  });
  return back(result.kind === "created" ? "created" : result.kind === "refused" ? `refused-${result.reason}` : "unavailable");
}

export async function lift(form: FormData): Promise<void> {
  const staff = await owner();
  const id = Number(text(form, "action", 15));
  const configuration = getPersistenceConfiguration();
  if (!configuration) return back("unavailable");
  return back(await liftAction(configuration, staff, id));
}

export async function changeStatus(form: FormData): Promise<void> {
  const staff = await owner();
  const incident = text(form, "incident", 32), status = text(form, "status", 20);
  if (!INCIDENT_ID.test(incident) || !isStatus(status)) return back("invalid");
  const configuration = getPersistenceConfiguration();
  if (!configuration) return back("unavailable");
  return back(await setIncidentStatus(configuration, staff, incident, status));
}
