# NEXT: read this first, then AGENTS.md

Rewrite, do not append. Under 40 lines; history is in git. No merge or push status here (AGENTS.md, Working with Anthony).
**Updated:** 2026-11-25. Branch `fix/site-domain` (worktree `C:\LocalClaude\chateau-domain`): the site moves to
`www.chateaucapitaine.com` and the staff-host gap from the pre-launch audit is closed (ADR-0007). **Return gate: away**.

## On this branch
- `site.url` is `https://www.chateaucapitaine.com` (canonical, sitemap, robots, OG, structured data, staff redirect).
- ADR-0007: the proxy's ADR-0005 host split now runs on paths with a dot too, so the public layout and inkind.js
  can't load on the staff host. Public pages stay static.
- Sign-in, content and security notice lookups and `translateContent` ignore inherited names (`?reason=constructor`
  gave a 500).
- Docs: the 2026-11-20 status of NEXT, BACKLOG, release checklist and log (were uncommitted in the main tree), plus today.

## What exists (checked 2026-11-20 and 2026-11-25)
- GitHub `ChateauCapitane/chateau-capitane`, CI green. Vercel team ChateauCapitaine (Pro, 2 seats, $40/month) in
  Chrome profile `claudesosn08`, project `chateau-capitane`; pushes to `main` deploy production.
- Supabase org ChateauCapitaine (Free, no backups), project `chateau-capitaine`, us-east-1, 2 Auth users.
- Domain `chateaucapitaine.com` bought 2026-11-25 on Cloudflare (Anthony's personal account).

## Next, in order
1. Claude in Chrome connects www (main), apex (redirect to www) and admin in Vercel with DNS-only Cloudflare
   records, sets `ADMIN_HOST=admin.chateaucapitaine.com`, Supabase Site URL `https://admin.chateaucapitaine.com`.
2. Anthony runs `/api/health?ready=1` with HEALTH_TOKEN: no `staff_host_unset`, no `security_detection_stale`.
   Then staff sign-in, a publish and a photo upload on `admin.chateaucapitaine.com`.
3. SEC-09 privacy notice (legal launch item), owner answers in BACKLOG, UI audit fixes.
4. Resend alerts to Anthony, uptime monitor, `RETENTION_ENABLED=1` a week after launch.

## Workflow
- Gates: `npm run gate -- verify build db`. UI: Playwright MCP at 375/768/1280, EN and `/ru`.
- Windows: `npm.cmd` / `npx.cmd`. No `python`. Claude in Chrome: the `claudesosn08` profile.
- The main tree holds uncommitted UI Builder work on `ui/U1-staff-dashboard` (staff dashboard, `docs/staff-guide.md`).
- Builder handoffs can claim an edit that did not apply (2026-11-14): grep for it before accepting.
- Migrations on the hosted project are applied by hand in the SQL editor, in name order.

## Known, not fixed
- Every deferred item, risk and open decision is in `docs/BACKLOG.md`.
- Never exercised: live Resend alert email, staff flows on the hosted site.
