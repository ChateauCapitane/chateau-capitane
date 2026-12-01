# Backlog

The single list of deferred work. Anything a slice skips, an unfixed review finding, a known shortcut or a risk is added here **in the same change**. Delete a line when its item is built. Only the owner moves an item to "Dropped".

## Risks

- Dev-only advisories (2026-11-12, `npm audit`: 9 = 8 moderate + 1 high; runtime has 0): `minimatch` high GHSA-g3hv-75wg-m249 via `@typescript-eslint/typescript-estree`, and `zod` <4.6.6 moderate via `eslint-plugin-react-hooks`. Both come in through `eslint-config-next`; the minimatch fix needs `--force`. Recheck before release.
- `npm audit signatures` (registry signature check) couldn't run in the cloud container ("Failed to download", cause unconfirmed). Run it on the owner's PC or in CI.
- Lockfile: npm on Linux (10.9.9 and 11.21.2) dropped 38 `"libc"` entries from `package-lock.json` during the 16.4.6 upgrade. Linux installs may fetch both the glibc and musl native builds (extra download, nothing broken), and a Windows npm may add them back (noisy diff).
- Supabase stays on the Free plan (Anthony, 2026-11-20: "we dont need it since we are not storing much data"): no backups, so lost or wrong staff content, photos or staff rows cannot be restored; the restore drill is dropped with it. Upgrade to Pro (~$25/month) if that changes.
- Hosted Supabase (2026-11-20): every table exists and the security heartbeat runs, but migrations were applied by hand (the dashboard shows no CLI migration history), so a future migration must also be applied by hand, in order. Staff sign-in, content publish and gallery upload on the hosted project are still unchecked (manual-checks).
- Unchecked until the domain exists: Resend alert delivery, Vercel request-size limits, real `x-vercel-forwarded-for` values.
- CI is green (runs 3 to 9, 2026-11-20). The pinned actions target Node 20 (GitHub forces Node 24); move to v5 tags when convenient.
- Click counts (ADR-0003, security audit 2026-11-13, low): off Vercel there is no `x-vercel-forwarded-for`, so every tap shares one "unattributed" rate-limit bucket (30 per 10 min) and real taps get dropped. Recheck when the host is chosen (B12). The beacon and the `/admin` exclusion were checked in a local browser on 2026-11-13; the count reaching a real database is still unchecked (staging check in manual-checks).
- Security events (audit 2026-11-14, low): the write cap (60 per event code per minute) is per server instance, so the real ceiling grows with Vercel instances (`ponytail:` in `src/lib/server/security/record.ts`); and it is per code, not per network, so one flooding network can crowd out a quieter second one's events for that minute (detection still fires for the flooder). Upgrade: a shared bucket in the database, a per-network share.
- Security (audit 2026-11-14, low): a track flood above the site-wide cap (600 per 10 min) drops real tap counts for everyone (fails closed by design). Staff host and the `isStaffHost` check trust the raw `Host` header; correct on Vercel, recheck if B12 moves hosting behind another proxy.
- Accepted shortcuts: the Supabase secret key doubles as the rate-limit HMAC key; a few networks can fill the site-wide contact cap (guests then see the phone number); a retry lost during a package rename gives a 409 and a possible duplicate.

## Deferred work

- Analytics leftovers from ADR-0003: language split for inquiries (column + intake change), page views (Search Console covers search; revisit Cloudflare Web Analytics terms if needed), CSV export.

- B12 staging and release ([release checklist](release-checklist.md)): blocked on the owner's accounts.
- Uptime monitor and alert destination; real restore drill on staging.
- Staff access: forgot-password form, MFA, role management screen (roles are SQL-only today).
- Inbox: assignment field, filter by kind, review screen for unmatched delivery events. Search is a sequential scan; fine at current volume.
- Content publishing: add or remove whole sections or packages, reordering, closing after midnight, pruning old versions.
- Gallery: reordering, new sections, crop control; unused photos are cleaned up by hand; removed photos can linger about 2 hours in caches.
- Russian: staff can't enter Russian text, so new staff-edited dishes show in English on `/ru` until added to `src/lib/i18n/content-ru.ts`.
- Lint: unused `eslint-disable` directive at `src/app/apple-icon.tsx:16`.
- UI audit fixes (2026-11-14, [ui-audit.md](ui-audit.md); H1 320px header fixed 2026-11-26, below 375px the header tightens and the RU menu button sits flush with the right edge at 320px). Suggested order:
  (M1+M2 dropped with the contact form, ADR-0006) →
  M4 staff sign-in shows the public header and a RU link to a 404 → quick wins (L1 404 title, L2 typo, L3 "Позвонить",
  em dashes in EN copy; RU dashes need a rule decision) → L4 image `sizes`. S1-S4 suggestions and an inKind popup check
  on a preview deploy.
- Leftovers of the calls-only removal (ADR-0006, reviews 2026-11-16, all harmless dead names):
  `.env.example` still lists `CONTACT_TO_EMAIL` and `RESEND_WEBHOOK_SECRET` (the builder's session may not read env
  files; Anthony can delete those two lines). Dead security rule R4 (Resend webhook) in `security/rules.ts:61-67` and
  `webhook_bad_signature` in `record.ts`. The DB check constraints and `security_gate` still accept `contact_*`,
  `contact` and `pause_contact`; a stale comment at `api/health/route.ts:8`. `events.packageLabel` / `packageLabel()`
  may be unused. No live database ever ran, so no `pause_contact` rows can exist.
- Domain `chateaucapitaine.com` (bought 2026-11-25) is on Anthony's personal Cloudflare account; move it to a
  restaurant-owned account when the site is handed over. Vercel bills 2 Pro seats ($40/month); drop one if unused.
- Pre-launch audit leftovers (2026-11-25, low): `X-Powered-By` header (`poweredByHeader: false`); HSTS
  `max-age=86400` without includeSubDomains, raise after the checklist passes; `callRpc`, `recordClick` and the Resend
  fetch follow redirects (`redirect: "error"`); `session.ts:11-14` comment overstates SameSite=Strict (www and admin
  are the same site), consider `Cross-Origin-Resource-Policy: same-origin` on `/admin/*`; `/media/<unknown id>` 404s
  may miss the CDN cache (SEC-03); `/api/*`, `/media/*`, robots and sitemap still answer on the staff host (ADR-0007);
  the AGENTS.md "first build fails on purpose" note looks stale (`npm audit --omit=dev` 0 on 2026-11-25).
- Docs out of date (readiness review 2026-11-25): `backend-operations.md` assumes Supabase Pro backups and "no
  deployment yet"; `.env.example` lacks `HEALTH_TOKEN`, `MONITOR_TOKEN`, `ADMIN_HOST`, `RETENTION_ENABLED`,
  `SECURITY_ALERT_EMAIL`, `SECURITY_ACTIONS_DISABLED` (Anthony edits it); README has no `RETENTION_ENABLED` row.
- Staff email links (Chrome check 2026-11-26): Supabase Free sends its default templates (`{{ .ConfirmationURL }}`, no
  `token_hash`) until custom SMTP is set, so invite and reset links fail on `/admin/confirm`; built-in sender is 2/hour.
  Anthony (2026-11-26): staff need no login for now. Fix with the Resend task: verify `chateaucapitaine.com` in Resend,
  Resend as Supabase SMTP, edit both templates, and the security-alert env vars. Vercel "auto-add committers as
  Developers" ($20/seat) is on.
- Privacy page (2026-11-26, live with SEC-09): the RU title breaks at a soft hyphen but no hyphen glyph shows in Bodoni Moda at 375px
  ("конфиден / циальности"); readable. inKind must add `chateaucapitaine.com` (its API refuses the domain, pop-up never shows).
- Codex audit leftovers (2026-11-26): security cron marks an alert sent before Resend confirms delivery and still
  returns 200 on failure (fix in the Resend task); a Supabase outage on a cache miss can break home/menu/contact/
  gallery/banquet pages (only the layout has a fallback); public CSP has no `script-src` (inKind); ADR-0005 credits
  SameSite=Strict for cross-host protection, but www and admin are same-site (the refresh route's Sec-Fetch-Site
  check does the work). Privacy notice vendor claims (inKind, US-only processing) rest on owner statements.
- Accessibility: axe (WCAG 2.2 AA) found 0 violations on 11 live pages EN and RU (2026-11-25). A keyboard and
  screen-reader pass by hand and an accessibility statement page are still to do (ADA risk is highest in New York).
- Release: there is no "send a test security alert" button; step 5 of the release checklist waits for a real alert.
- Owner answers to apply (2026-11-16, from the [launch roadmap](https://claude.ai/artifact/2knxWr3TM1zwZEfhbmiHiJ)):
  lunch $25 (keep); Fri/Sat $100 minimum is per person (keep); pelmeni/vareniki $16 per plate (keep); add the
  "Special Garnishes $6" list (angel hair pasta, mushroom couscous, creamy risotto, home potatoes, creamy polenta,
  Brussels sprouts); neighborhood Gravesend; valet parking; nearest subway Q at Neck Rd; delivery via Uber Eats or by
  phone; no happy hour; price range $$$; inKind shows on `/ru` and the owner accepted its terms. Still open: dietary
  dishes, email in schema, ratings, room photos, name spelling, whether inKind works off the final domain.
- Staff editing (ADR-0008/0009, 2026-11-29): undo beyond Restore from history. Editor reviews (low): focus return
  after Move/Delete, per-field dialog names, a skip-to-Save link, editor UI strings into `en.ts`/`ru.ts` (step 3);
  no rate limit on `saveDocument`/`uploadPhoto` (staff only; library capped at 500, 4 MB body); empty descriptions
  and captions have no click target of their own; photo "feature" (wide) toggle; photo alt text not editable as copy.
  Unchecked: the editor in a browser (needs a staff session), nested-container spacing in the editor.
- Undo fix leftovers (live check 2026-11-30, `fix/undo-resets-draft`): each Undo or Put on website adds a copy of the
  live version to the history, and the content page then says "Draft, not published" although both match (it compares
  version numbers; publishing it is harmless). If another staff member saves in the same second, the reset is skipped
  with a "reload" notice. Unchecked live: the editor at phone and tablet widths (Chrome window would not resize).
- Editor security review (low, 2026-11-29): photos are stored on upload, before Save, so abandoned edits use up the
  500-photo library (needs a cleanup of unreferenced media or a per-staff upload limit); the client editor imports
  pure helpers from `src/lib/server/content/document.ts` (no `server-only` there today; move them out of `lib/server`
  before that file imports anything server-only); `contentRu` keeps entries for renamed dishes.
- Staff Preview shows the published wording, not a draft's `copy` overrides (Preview is rarely used since Save and
  update publishes directly).
- Russian staff area (ADR-0009 step 3), still English: validation messages from `document.ts`, the security
  page's technique/investigation texts. Sessions signed in before step 3 sign in once more on `/ru/admin`.
- Staff pages (U1 reviews 2026-11-27, low): Sign out shows on an expired cookie (harmless, pages check access);
  sign-in panel sits high at 1280px; "Staff" appears in the header and as the eyebrow. Unchecked: Sign out after a real
  sign-in, the dashboard "No taps recorded yet." state, CSP errors gone on the live staff host.
- Gallery photos: no sharp, text-free photos of the dining room, bar or banquet tables exist as stills (only in reels),
  so "The rooms" is hidden and "Private events" has one photo (a lonely row at 768px and up). Needs real room and
  banquet photos from the owner, or stills from the restaurant's reels.

## Workflow (ADR-0001)

- `scripts/overseer.mjs` budgets are SteamRoller's (warn 1500, stop 3500 changed lines); recalibrate after about 10 merged slices here.
- No automated browser suite (e2e/visual gate steps). UI checks are Playwright MCP screenshots by hand; add a suite only if a UI regression slips through.
- No hand-check gate inside `npm run verify` (SteamRoller's `handChecks.mjs`); the return gate is enforced by `/go` reading `docs/manual-checks.md`.

## Dropped

(Owner only.)
