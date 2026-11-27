# NEXT: read this first, then AGENTS.md

Rewrite, do not append. Under 40 lines; history is in git. No merge or push status here (AGENTS.md, Working with Anthony).
**Updated:** 2026-11-26. Branch `fix/codex-audit` (worktree `C:\LocalClaude\chateau-domain`): fixes from an
independent Codex audit, approved by Anthony 2026-11-26. **Return gate: away** (`docs/manual-checks.md`).

## On this branch
- Privacy notice (live at `/privacy`): security records now state each real retention rule (incidents while open and
  12 months after closing) and describe the keyed network code; tap counts are "how often, by day and language".
  The notice relies on `RETENTION_ENABLED=1` in Vercel Production (Anthony sets it before the push).
- Mobile header fits at 320-374px in EN and RU (tighter spacing below 375px, 44px targets); 375px and up unchanged.
- Other audit findings logged in BACKLOG ("Codex audit leftovers").

## Live (checked 2026-11-26)
- `www.chateaucapitaine.com` (apex 308 to www), staff only on `admin.chateaucapitaine.com` (`ADMIN_HOST` set).
  Vercel team ChateauCapitaine (Pro), project `chateau-capitane`; pushes to `main` deploy production. Security cron
  runs every 5 minutes with 200s. 6 Production env vars, no Resend yet.
- Supabase org ChateauCapitaine (Free, no backups), project `chateau-capitaine`, us-east-1. Sign-up off, Site URL
  `https://admin.chateaucapitaine.com`, only `public` + `graphql_public` exposed.
- Domain on Anthony's personal Cloudflare account, 3 DNS-only CNAMEs to Vercel.
- Staff need no login for now (Anthony, 2026-11-26). Invite/reset email links don't work yet (BACKLOG).

## Next, in order
1. Anthony: `/api/health?ready=1` with the real HEALTH_TOKEN (expects `"status":"ok"`); remove the extra Vercel seat.
2. Owner asks inKind to add `chateaucapitaine.com` (its pop-up is refused on the new domain).
3. Owner answers in BACKLOG, UI audit fixes (320px RU overflow first), accessibility statement and a hand check.
4. Resend task: domain in Resend, Supabase SMTP + templates, security alerts to Anthony; uptime monitor;
   `RETENTION_ENABLED=1` a week after launch.

## Workflow
- Gates: `npm run gate -- verify build db`. UI: Playwright MCP at 375/768/1280, EN and `/ru`.
- Windows: `npm.cmd` / `npx.cmd`. No `python`. Claude in Chrome: the `claudesosn08` profile.
- The main tree holds uncommitted UI Builder work on `ui/U1-staff-dashboard` (staff dashboard, `docs/staff-guide.md`).
- Builder handoffs can claim an edit that did not apply (2026-11-14): grep for it before accepting.
- Migrations on the hosted project are applied by hand in the SQL editor, in name order.

## Known, not fixed
- Every deferred item, risk and open decision is in `docs/BACKLOG.md`.
- Never exercised: live Resend alert email, staff flows on the hosted site.
