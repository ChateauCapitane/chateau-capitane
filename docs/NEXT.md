# NEXT: read this first, then AGENTS.md

Rewrite, do not append. Under 40 lines; history is in git. No merge or push status here (AGENTS.md, Working with Anthony).
**Updated:** 2026-11-27. Branch `ui/U1-staff-dashboard`, with `main` merged in: staff area rework.
**Return gate: away** (`docs/manual-checks.md`).

## On this branch
- Staff pages have their own header (logo, "Staff", Sign out when signed in); no public nav, RU, phone, Book now or
  footer. Sign-in is a centred panel. Dashboard tiles, content, preview and security pages restyled (`admin-ui.tsx`).
- ADR-0008: on-page "Google Slides" editing, approved 2026-11-27, not built yet.
- inKind pop-up settings for the owner or Nasima in `docs/manual-checks.md` (domain, every visit, our look, Russian).

## Live (checked 2026-11-26)
- `www.chateaucapitaine.com` (apex 308 to www), staff only on `admin.chateaucapitaine.com`. Vercel team
  ChateauCapitaine (Pro); pushes to `main` deploy production. Supabase Free, no backups. No Resend yet.

## Next, in order
1. ADR-0008 build on a new branch: builder writes `saveDocument` + photo upload and removes the section forms;
   UI Builder writes the `editable` view mode and the page editor (disjoint files). Reviews: code, security, UI.
2. Anthony: `/api/health?ready=1` with the real HEALTH_TOKEN; remove the extra Vercel seat.
3. Owner: inKind settings; answers in BACKLOG. Google Search Console and Business Profile at launch (Anthony, 2026-11-27).
4. Resend task: domain, Supabase SMTP + templates, security alerts to Anthony; uptime monitor;
   `RETENTION_ENABLED=1` a week after launch.
5. Later: Russian editing via machine translation (own ADR); editable page headings.

## Workflow
- Gates: `npm run gate -- verify build db`. UI: Playwright MCP at 375/768/1280, EN and `/ru`.
- Windows: `npm.cmd` / `npx.cmd`. No `python`. Claude in Chrome: the `claudesosn08` profile.
- Close the Playwright browser when done; another session can't open it while one holds it (2026-11-27).
- Builder handoffs can claim an edit that did not apply (2026-11-14): grep for it before accepting.
- Migrations on the hosted project are applied by hand in the SQL editor, in name order.

## Known, not fixed
- Every deferred item, risk and open decision is in `docs/BACKLOG.md`.
- Unchecked: Sign out after a real sign-in, the dashboard empty state, live staff flows, Resend alert email.
