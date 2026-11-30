# ADR-0009. Save and update, every text editable, Russian staff area

Date: 2026-11-29 · Status: accepted (Anthony approved 2026-11-29; amends ADR-0008 points 3 and 5, and the
"English only" rule for staff pages in AGENTS.md and ADR-0005)

## Context
ADR-0008 planned on-page editing of the menu, banquet packages and gallery with an explicit Save draft, then the
existing Preview and Publish. Anthony (2026-11-29) asked for three changes:
- The editing screen shows each change as it is typed; guests see nothing until one "Save and update" click at the
  bottom publishes it. No separate preview step.
- Every text on the public site that is not a button is editable (headings, descriptions, footer, every public page),
  in English and in Russian, so the owner can tune wording and see what fits next to the chosen photos.
- The staff area is available in Russian.

## Decision
1. **Save and update (step 1, this branch now).** The editor keeps its draft in browser state and re-renders the real
   view on every keystroke. One button, "Save and update", calls `saveDocument`, which saves the draft revision with its
   base (stale check unchanged) and then publishes that revision through the existing `publishRevision`, after
   `validateDocument`. History and Restore stay as the undo. The content home's Preview and Publish of a draft remain
   for drafts made before this change and for restores.
2. **Every non-button text editable, EN and RU (step 2).** Scope: all public pages and the footer. Fixed in code, not
   editable: the phone number, address, OpenTable link and the lunch rules (three courses, beverages excluded), so a
   typo can't break calling or booking. Russian is typed by staff; this replaces ADR-0008 point 5 (machine
   translation). No database table or migration change. Mechanism, from scout map S-0008 (feat/page-editor@ee1132d):
   - Facts: public text comes from `en.ts`/`ru.ts` (sync `getDictionary`, `dictionary.ts:1-15`, no server-only
     import); none is hard-coded in JSX. Russian menu, banquet and gallery text goes through `translateContent`
     (`contentRu`, keyed by the English text) inside the components. Published content is one cached read
     (`content.ts`, tag `site-content`). `en.ts` is 17.7 KB, `ru.ts` 26.7 KB.
   - `ContentDocument` gains `copy?: { en?: Record<string, string>; ru?: Record<string, string> }`, overrides keyed by
     the dotted dictionary path (`home.teaser.title`), and `contentRu?: Record<string, string>`, overrides merged over
     the built-in `contentRu`. Only changed texts are stored. Editing an English dish name leaves its Russian empty
     until staff type one in the Russian view (it shows the English meanwhile, as today).
   - `validateDocument` accepts only paths that are string leaves of `en.ts` and not on a fixed list: `htmlLang`,
     `ogLocale`, `otherLanguage`, `nav`, `aria`, `header`, `cta` (buttons and links), `meta`, `schema` (not visible
     text), `privacy` (the legal notice states what the code does; it changes with the code), and the lunch-rule keys.
     Plain text only (React escapes it), a per-text length cap, the existing document size cap. Items of string
     arrays (`home.dishes.2`) are editable by index, the array keeps its length. Texts built by functions with live
     values (prices, names, hours) stay fixed; their values are already editable as content.
   - Pages read a server helper that merges the published overrides over the built-in dictionary and `contentRu`
     from the same cached read. The sync view bodies take the dictionary as a prop so the editor renders them with the
     draft's overrides. `site.ts` (name, phone, address, OpenTable, hours format) stays fixed.
   - The editor gets an English/Russian switch and one editing page per public page; the menu, events and gallery
     editors from step 1 become three of them.
3. **Russian staff area (step 3).** Staff pages render in English or Russian with a language switch, at `/admin` and
   `/ru/admin` on the staff host only. `src/proxy.ts` keeps every admin path, both languages, off the public host
   (ADR-0007). Staff strings go in `en.ts`/`ru.ts` like public strings. ADR-0005 (no third-party scripts on staff
   pages) is unchanged.

## Consequences
- Publishing is one click; a typo goes live until fixed or restored. Accepted by Anthony for speed.
- Risk tier high (staff Server Functions, proxy in step 3): gates plus `code-reviewer`, `security-auditor`,
  `ui-reviewer`; `src/proxy.ts` change reviewed by `security-auditor`.
- Staff session on two paths (builder, 2026-11-29): the same tokens are kept in two host-only, httpOnly cookie pairs,
  Path=/admin and Path=/ru/admin, written and cleared together, so neither cookie reaches public pages. Server
  Functions pick the redirect language from the Referer; it only chooses which same-site admin path to redirect to.
  `proxy.ts` needed no change (ADR-0007 already covers `/ru/admin`).
- `next.config.ts`: the staff CSP and `Cache-Control: private, no-store` header rule (ADR-0005) also applies to
  `/ru/admin/:path*` (code review, 2026-11-29: it matched `/admin/:path*` only).
- AGENTS.md (Layout, staff row) and `docs/staff-guide.md`, `README.md` change when step 3 ships.
