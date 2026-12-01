"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionary";
import { requireStaff, staffPrefix } from "@/lib/server/auth/session";
import {
  CONTENT_TAG, getContentState, getRevision, publishRevision, saveDraft,
} from "@/lib/server/content/content";
import { ContentError, MAX_DOCUMENT_BYTES, photoDate, photoUrl, validateDocument } from "@/lib/server/content/document";
import { addMedia, NotAPhotoError, processPhoto } from "@/lib/server/content/media";
import { getPersistenceConfiguration } from "@/lib/server/inquiries/persistence";
import { liveSecurity } from "@/lib/server/security/record";

// Server Functions are public POST endpoints: each re-checks staff access and validates every field.

const revisionId = (value: FormDataEntryValue | null) => {
  const id = typeof value === "string" && /^\d{1,15}$/.test(value) ? Number(value) : 0;
  return id >= 1 ? id : null;
};

/** JSON with sorted keys, so the same content compares equal however the database ordered its keys. */
const canonical = (value: unknown) => JSON.stringify(value, (_key, item) =>
  item && typeof item === "object" && !Array.isArray(item) ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a < b ? -1 : 1)) : item);

/** `draft` is set when the changes were saved as a draft revision but not published; use it as the base for a retry. */
export type SaveDocumentResult = { ok: true; base: number | null } | { error: string; draft?: number };

/** Saves the whole edited document as a new draft and publishes it. `base` is the draft revision the editor started from. */
export async function saveDocument(base: number | null, document: unknown): Promise<SaveDocumentResult> {
  const prefix = await staffPrefix();
  const t = getDictionary(prefix ? "ru" : "en").admin.content;
  const { unavailable: UNAVAILABLE, stale: STALE, notPublished: NOT_PUBLISHED } = t;
  const staff = await requireStaff(`${prefix}/admin/content`);
  if (base !== null && !(Number.isSafeInteger(base) && base >= 1)) return { error: UNAVAILABLE };
  const configuration = getPersistenceConfiguration();
  if (!configuration) return { error: UNAVAILABLE };
  let result: string, saved: string;
  try {
    // Size first, so an oversized body is refused before it is walked; saveDraft validates the draft again.
    if (new TextEncoder().encode(JSON.stringify(document) ?? "").length > MAX_DOCUMENT_BYTES) return { error: t.tooLarge };
    const valid = validateDocument(document);
    saved = canonical(valid);
    result = await saveDraft(configuration, staff, base, valid);
  } catch (error) {
    if (error instanceof ContentError) return { error: error.message };
    throw error;
  }
  if (result === "stale") return { error: STALE };
  if (result !== "saved") return { error: UNAVAILABLE };
  // The save result carries no revision id; read the new draft back, check it again, then make it live.
  const state = await getContentState(configuration, staff);
  const draft = state?.draft;
  if (!draft) return { error: NOT_PUBLISHED };
  // Someone else may have saved in the gap: only this call's own content is published, never another person's draft.
  try { if (canonical(validateDocument(draft.document)) !== saved) return { error: STALE }; }
  catch { return { error: NOT_PUBLISHED, draft: draft.id }; }
  if (await publishRevision(configuration, staff, draft.id) !== "published") return { error: NOT_PUBLISHED, draft: draft.id };
  // Every public page that shows content re-renders on its next visit.
  updateTag(CONTENT_TAG);
  return { ok: true, base: draft.id };
}

export type UploadPhotoResult = { ok: true; media: string; aspect: string; date: string; url?: string } | { error: string };

/** Checks and stores one photo. It is not part of the document until the editor saves it there. */
export async function uploadPhoto(form: FormData): Promise<UploadPhotoResult> {
  const prefix = await staffPrefix();
  const t = getDictionary(prefix ? "ru" : "en").admin.content;
  const UNAVAILABLE = t.unavailable;
  const staff = await requireStaff(`${prefix}/admin/content`);
  const configuration = getPersistenceConfiguration();
  if (!configuration) return { error: UNAVAILABLE };
  const file = form.get("file");
  const text = (name: string) => { const value = form.get(name); return typeof value === "string" ? value.trim().slice(0, 600) : ""; };
  try {
    if (!(file instanceof File) || file.size === 0) return { error: t.choosePhoto };
    const date = photoDate(text("date"), t.dateTaken);
    const url = photoUrl(text("url") || undefined, t.sourceLink);
    let photo;
    try { photo = await processPhoto(new Uint8Array(await file.arrayBuffer())); }
    catch (error) {
      // A file that is not a real photo of an allowed type is counted (rule R7); size and shape refusals are not.
      if (error instanceof NotAPhotoError) await liveSecurity.event({ headers: await headers() }, "upload_refused", configuration);
      throw error;
    }
    const media = await addMedia(configuration, staff, photo, { date, url });
    if (media === "full") return { error: t.libraryFull };
    if (!media) return { error: UNAVAILABLE };
    return { ok: true, media, aspect: photo.aspect, date, url };
  } catch (error) {
    if (error instanceof ContentError) return { error: error.message };
    throw error;
  }
}

/** Makes a revision live: the draft, or an older revision to roll back. */
export async function publish(form: FormData): Promise<void> {
  const staff = await requireStaff(`${await staffPrefix()}/admin/content`);
  const id = revisionId(form.get("revision"));
  const configuration = getPersistenceConfiguration();
  if (!id || !configuration) redirect(`${await staffPrefix()}/admin/content?notice=unavailable`);
  const revision = await getRevision(configuration, staff, id);
  if (!revision) redirect(`${await staffPrefix()}/admin/content?notice=${revision === null ? "not-found" : "unavailable"}`);
  // Re-check before going live; a revision that no longer passes validation is never published.
  try { validateDocument(revision.document); } catch { redirect(`${await staffPrefix()}/admin/content?notice=invalid`); }
  const result = await publishRevision(configuration, staff, id);
  if (result !== "published") redirect(`${await staffPrefix()}/admin/content?notice=${result === "not_found" ? "not-found" : "unavailable"}`);
  // Every public page that shows content re-renders on its next visit (before the draft sync, which may fail).
  updateTag(CONTENT_TAG);
  // The editors open from the draft. Publishing a revision that is not the draft (Undo, Put on website) would leave
  // an older draft behind, and the next Save and update would silently republish it: make the draft match what is live.
  let synced = false;
  try {
    const state = await getContentState(configuration, staff);
    synced = !!state && (state.draft?.id === id ||
      await saveDraft(configuration, staff, state.draft?.id ?? null, validateDocument(revision.document)) === "saved");
  } catch { /* reported below; the revision is live either way */ }
  redirect(`${await staffPrefix()}/admin/content?notice=${synced ? "published" : "published-draft-stale"}`);
}

/** Copies an older revision into a new draft, so editing continues from it. */
export async function restore(form: FormData): Promise<void> {
  const staff = await requireStaff(`${await staffPrefix()}/admin/content`);
  const id = revisionId(form.get("revision"));
  const base = revisionId(form.get("base"));
  const configuration = getPersistenceConfiguration();
  if (!id || !configuration) redirect(`${await staffPrefix()}/admin/content?notice=unavailable`);
  const revision = await getRevision(configuration, staff, id);
  if (!revision) redirect(`${await staffPrefix()}/admin/content?notice=${revision === null ? "not-found" : "unavailable"}`);
  let result: string;
  try { result = await saveDraft(configuration, staff, base, validateDocument(revision.document)); }
  catch (error) {
    if (error instanceof ContentError) redirect(`${await staffPrefix()}/admin/content?notice=invalid`);
    throw error;
  }
  redirect(`${await staffPrefix()}/admin/content?notice=${result === "saved" ? "restored" : result}`);
}
