# Manual checks for Anthony

Things only Anthony (or the restaurant owner) can do or provide by hand, collected so they run in one sitting. Agents
add an item whenever something cannot be tested automatically, and tick it off only when Anthony says it is done. Keep
each item to what to do and what to expect.

**Return gate: away**

While this says `away`, nothing is blocked. When Anthony says "I'm back", the planner changes it to `back`; then the
only work is his checks and fixing what they find (`/go`, `.claude/rules/session-workflow.md`, *Start*) until no box
under *Open* is still `- [ ]`. A box counts as done as `- [x]` (passed) or `- [!]` (failed; the problem goes to
`docs/BACKLOG.md` in the same edit). Only Anthony's word ticks a box or drops an item. No agent changes this line except
on his "I'm back" or "I'm away". Only items under *Open* block; *Later* waits for the release (B12).

Dev from PowerShell: `npm.cmd run dev`, then http://localhost:3000 (English) and http://localhost:3000/ru (Russian).

## Open

- [ ] **Russian read-through.** A native Russian speaker reads every `/ru` page. Check the names (Стэнли, Алик,
  "Шеф Стэн"), the "Звонок" button, dish names and the banquet wording. Expect: nothing reads as machine-translated.
- [ ] **Neighborhood name.** Tell us which name guests use: Sheepshead Bay or Gravesend. It then goes into the home
  "Visit us" heading and the menu and contact copy.
- [ ] **Facts to confirm** before they appear on the site: parking, nearest subway, delivery, vegetarian or gluten-free
  dishes, happy hour.
- [ ] **Ratings.** Star ratings and review counts for Yelp, Google and OpenTable. Shown as text with links, never in
  Google markup.
- [ ] **Schema details.** Confirm the price range ($$$), and whether the restaurant email goes into the schema.
- [ ] **Photos and wording.** Real photos with provenance for the About page; the owner's wording for well-known dishes.

## Later (outside accounts; wait for the release)

- [ ] **Google Business Profile:** primary category Russian restaurant, plus Seafood restaurant and Banquet hall; one
  spelling of the name everywhere (site, Yelp and OpenTable differ today).
- [ ] **inKind pop-up settings (owner or Nasima, in the inKind partner portal; decided 2026-11-27).** Our site already
  loads inKind's script; inKind picks the pop-up by domain and today refuses `chateaucapitaine.com`. Change:
  1. Add the domain `chateaucapitaine.com` (targeting URL `https://www.chateaucapitaine.com/`, "containing").
  2. Show on every visit, immediately: loading delay 0, impression limit off (old site: 1 impression, 1 day).
     Unverified whether the portal allows "every visit". Note: Google can rank mobile pages lower when a pop-up
     covers the page on arrival; switch back to once a day if search suffers.
  3. Look: border radius 0; background `#0d0d0d`; text `#efe7d6`; button `#c6a15b` with `#0d0d0d` text; font link
     `https://fonts.googleapis.com/css2?family=Albert+Sans&display=swap`; restaurant logo; a real restaurant photo
     as header image.
  4. Same offer as today: "Get $50 toward your next $150+ visit. Limited time only!"
  5. A second pop-up in Russian, targeting `https://www.chateaucapitaine.com/ru` only.
  6. Preview before going live: open the site with `#modal-test-<modal id>` on the address.
  The owner agrees to inKind's guest-data terms. Not rebuilt in our code: it would rely on inKind's unpublished
  sign-up connection, which can change without notice.
- [ ] **Release accounts and costs** ([release checklist](release-checklist.md) section 1): Vercel Pro + Supabase Pro
  (about $45/month), Resend with a verified domain, an uptime monitor, first staff names and emails.
- [ ] **Tap counts on staging (ADR-0003):** tap Book now and Call on `/` and `/ru`, then check that the admin dashboard
  table counts them, at 375/768/1280px. Not checked locally, because admin needs a real staff login.

## Done

- [x] **Push rule** (2026-11-12, changed 2026-11-13). Anthony allowed Claude to push, `main` included, only when he
  asks in that moment; every push asks first. Force pushes, `--all` and `--mirror` stay denied.
