# ADR-0008. On-page content editing for staff

Date: 2026-11-27 · Status: accepted (Anthony approved the "Google Slides" editing model and its limited first version
2026-11-27; planner wrote the scope)

## Context
Staff edit the menu, hours, lunch special, banquet packages and gallery through per-section forms
(`/admin/content/[section]`, `admin/content/actions.ts` `saveSection` → `editor.ts` `applySection`). Anthony wants
staff to see exactly what they are editing: the real page, where a click on text opens a text box in place, and photos,
dishes and sections are added, replaced or deleted where they sit.

Scout map S-0007 (origin/main@92820da):
- Everything editable is one `ContentDocument` (`src/lib/server/content/document.ts:9-19`), checked by
  `validateDocument` (:155), saved as a draft revision with a base revision (`content.ts:66`
  `staff_save_content_draft`), published by `staff_publish_content` (`content.ts:72`). Every staff RPC calls
  `require_staff` in SQL; every Server Function calls `requireStaff` (`actions.ts:32,77,94`).
- The public views are Server Components without client code: `menu-view.tsx` (hours, lunch, menu, notes),
  `private-events-view.tsx` + `tier-section.tsx` (packages), `gallery-view.tsx` + `photo-grid.tsx` (gallery).
  Admin preview already renders them with a draft (`preview/[revision]/page.tsx:50-53`).
- Russian for content is `contentRu`, keyed by the exact English text (`src/lib/i18n/content-ru.ts`,
  `dictionary.ts:13-14`), so an edited dish name shows in English on `/ru` until someone adds an entry.

## Decision
1. **Editing pages.** New staff pages `/admin/edit/menu` (hours, lunch special, menu, dining policies),
   `/admin/edit/events` (banquet packages) and `/admin/edit/gallery`. They replace the section forms at
   `/admin/content/[section]`, which are deleted in the same slice. The content home keeps Preview, Publish, restore
   and history, and links to the three editing pages. English only, staff host only, as every admin page.
2. **Same look as the public page.** The public view components get an optional `editable` mode. When it is off (all
   public pages), their output is unchanged. When it is on, each editable text and photo carries a field path
   (for example `menuCategories.2.items.5.priceCents`) for the editor to find. One client component,
   `src/components/admin/page-editor/`, holds the draft document in state, renders the view in `editable` mode,
   opens a text box in place on click (native `popover`/`<dialog>`, no library), and shows add, delete and move
   controls for dishes, sections, packages, courses and photos. If a view component can't be rendered from a client
   component (a server-only import), the builder reports it and stops; no copy of the view is written.
3. **Saving.** One new Server Function `saveDocument(baseRevision, document)` in `admin/content/actions.ts`:
   `requireStaff`, the existing `DOCUMENT_BYTES` size cap, `validateDocument`, then the existing `saveDraft` with the
   base revision, so two staff editing at once can't overwrite each other silently. Photo upload is one Server
   Function that reuses `photoUploads` + `addMedia` and returns the new media id; deleting a photo removes it from the
   document. Save is explicit (a Save draft button), plus a warning when leaving with unsaved changes. Publish,
   preview and restore are unchanged.
4. **Unchanged:** the database schema and migrations, staff auth, the staff CSP (ADR-0005; the editor is our own
   script), API routes, dependencies, and the public pages' output.
5. **Russian later, planned now.** Not in this slice. The intended next step: each text in the document may carry a
   Russian copy; saving an English edit fills a machine-translated Russian draft that staff check in Preview before
   publishing, with a free translation service without an expiring trial (decided when built). That step changes the
   document shape and needs its own ADR. This slice adds nothing for it, so nothing blocks it.

## Rationale
Rendering the real public components keeps "what you edit is what guests see" true without maintaining a second copy
of each page. Sending the whole validated document through one Server Function reuses the existing checks and
revision model, so the only new trust surface is one Server Function behind `requireStaff`.

## Consequences
- Risk tier high (staff Server Functions): gates (`verify`, `build`, `test:db` not needed: no SQL change) plus
  `code-reviewer`, `security-auditor` and `ui-reviewer`, Playwright at 375/768/1280 on the editing pages.
- Work split: the builder writes `saveDocument`, the photo upload function, removal of `saveSection`/`applySection`
  and the section pages, and their tests; the UI Builder writes the `editable` mode in the view components and the
  page editor. Disjoint file lists, set in the briefs.
- Not done (BACKLOG): editing page headings and other copy that lives in `en.ts`/`ru.ts`; Russian editing (point 5);
  undo history beyond discarding the draft.
- `docs/staff-guide.md` and `README.md` change in the same slice.
