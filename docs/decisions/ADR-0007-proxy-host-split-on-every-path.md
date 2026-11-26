# ADR-0007. The staff-host split runs on every path, including paths with a dot

Date: 2026-11-25 · Status: accepted (Anthony approved fixing the audit finding 2026-11-25; planner chose the proxy fix)

## Context
The pre-launch security audit (2026-11-25, H2) found that the `src/proxy.ts` matcher skips every path containing a
dot (`.*\\..*`). With `ADMIN_HOST` set, a request such as `admin.<domain>/ru/x.y` therefore never reaches the host
split of ADR-0005. It renders the public root layout, which loads inkind.js, on the staff origin, where it could act
with the staff cookies. Confirmed live on 2026-11-25: `/ru/foo.x` returns the public 404 with inkind.js in the HTML.
A first fix in the public root layout (`notFound()` when the host is the staff host) works, but reading `headers()`
there turns every public page from static to dynamic (build route table, 2026-11-25), so it was rejected.

## Decision
1. Drop `.*\\..*` from the proxy matcher. The other exclusions stay (`api`, `_next`, `media`, the icon, OG image,
   robots and sitemap files).
2. In `proxy()`, the ADR-0005 host split runs first, on every matched path. Directly after it, a path containing a dot
   returns `NextResponse.next()` unchanged, so public files (`/photos/*.jpg`) keep being served and are never
   rewritten to `/en/...`.
3. The public root layout stays static and has no host check.

## Consequences
- On the staff host, any non-staff path, dotted or not, redirects to the public site, so the public layout and
  inkind.js can no longer load there. On the public host, `/admin/...` with a dot returns 404, as without one.
- The proxy now also runs on requests for public files. That is a small extra cost per file request and no change in
  what is served.
- Still open (BACKLOG): `/api/*`, `/media/*`, `robots.txt` and `sitemap.xml` still answer on the staff host. They are
  harmless today, because none of them renders a page or loads a script.
