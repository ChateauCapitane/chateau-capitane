# NEXT: read this first, then AGENTS.md

Rewrite, do not append. Under 40 lines; history is in git. No merge or push status here (AGENTS.md, Working with Anthony).
**Updated:** 2026-11-30. Branch `fix/undo-resets-draft`, from `main` (the editor, ADR-0008/0009, is on main).
**Return gate: away** (`docs/manual-checks.md`).

## On this branch
- Fix found in the live editor check (2026-11-30): after Undo last publish or Put on website, the editor kept the
  undone version and the next Save and update put it back. Now the editor is reset to what is live; if that fails,
  staff see "Published. Reload before editing". The site refresh runs first either way.

## Live (checked 2026-11-26)
- `www.chateaucapitaine.com` (apex 308 to www), staff only on `admin.chateaucapitaine.com`. Vercel team
  ChateauCapitaine (Pro); pushes to `main` deploy production. Supabase Free, no backups. No Resend yet.
- Vercel env vars are Production only (checked 2026-11-29): previews have no database, so no staff sign-in there.

## Next, in order
1. Right after the merge (Anthony approved 2026-11-29): Anthony signs in at admin.chateaucapitaine.com in Chrome
   (`claudesosn08`); planner checks every editor page at 375/768/1280, EN and `/ru/admin`, edits nothing, one Save
   and update with no changes. Fix anything before staff get logins.
2. Owner: staff names and emails, room and banquet photos, open facts, inKind settings (email drafted 2026-11-29).
   A Russian speaker reads the staff and public Russian wording.
3. Anthony: `/api/health?ready=1` with the real HEALTH_TOKEN; remove the extra Vercel seat.
4. Resend task: domain, Supabase SMTP + templates, security alerts; uptime monitor; `RETENTION_ENABLED=1` a week after
   launch. Google Search Console and Business Profile at launch.

## Workflow
- Gates: `npm run gate -- verify build`. UI: Playwright MCP at 375/768/1280, EN and `/ru`.
- Windows: `npm.cmd` / `npx.cmd`. No `python`. Claude in Chrome: the `claudesosn08` profile.
- Stop dev servers with their child processes; an orphaned `next dev` left `.next/dev/types/routes.d.ts` empty and
  broke verify (2026-11-29). Fix: delete `.next/dev`, run dev once.
- Migrations on the hosted project are applied by hand in the SQL editor, in name order.

## Known, not fixed
- Every deferred item, risk and open decision is in `docs/BACKLOG.md`.
- Unchecked: the editor at phone/tablet widths (item 1), Sign out after a real sign-in, live staff flows, Resend alert email.
