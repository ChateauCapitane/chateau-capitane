# Anthony's problem and decision log

The problems Anthony found in Château Capitaine, his reasoning, and the fixes he chose. It exists so he can show his
own thinking (resume, interviews). The rules for each entry:
- **Found:** what Anthony noticed, in his words where possible.
- **His thinking:** what he concluded, asked for, chose or rejected. Only his own contribution goes here; what the
  agents proposed is marked as such.
- **Result:** what was built or decided, with the ADR or branch, and its status.

Newest first. Written by the planner at every READY TO SHIP and whenever Anthony gives a new report or decision.
Earlier history (B01-B12, SEO, Russian version) is in git (`git log -p -- next.md`) and was not backfilled.

## 2026-11-27: staff pages, inKind pop-up and "Google Slides" editing
- **Found:** the staff editing works through forms, so staff can't see exactly what they are changing; the inKind
  pop-up from the old site doesn't show on the new one.
- **His thinking:** he asked for editing that works like Google Slides: click text on the real page to change it in a
  box, add or delete photos where they sit. He accepted a limited first version (what staff edit today) and asked
  that staff can edit Russian later by editing English and getting an automatic translation. On inKind he corrected
  the agents: the guest's email goes to inKind, not our site, so a copy wouldn't break the no-forms rule. He wants
  the pop-up to open first on every visit. He chose to connect Google only once the site launches.
- **Result (agents):** staff pages got their own header, no public menu or footer, centred sign-in (branch
  `ui/U1-staff-dashboard`, gates green, code and UI reviews PASS, not committed yet). inKind settings for the owner
  in `docs/manual-checks.md` (rebuilding it in code was rejected: inKind's sign-up connection is unpublished).
  ADR-0008 records the on-page editor; building starts after this commit.
## 2026-11-26: independent audit by a second AI
- **What he did:** had Codex (OpenAI) audit the live site and the code with a prompt that gave it none of our earlier
  conclusions, so it could disagree with them. He also had penetration-test prompts written for Claude and Codex.
- **His thinking:** approved fixing what the audit proved wrong on the live site, and logging the rest.
- **Result (agents):** branch `fix/codex-audit`: the privacy notice now states the real retention rules and how the
  network code works; the phone header fits at 320px in both languages (it scrolled sideways before). Daily cleanup
  switched on (`RETENTION_ENABLED=1`). Four other findings in BACKLOG.

## 2026-11-26: privacy notice, and no staff logins yet
- **What he did:** asked for a privacy notice consistent with current law and asked to be questioned for the facts:
  contact details, how the inKind rewards program uses sign-ups, the revenue threshold for California's CCPA. When
  the legal name was unknown he asked whether it could be found; it came from New York's public liquor-licence list.
- **His thinking:** he approved the text to publish. When a live check showed staff invite emails would fail, he
  decided staff need no login for now instead of rushing an email setup.
- **Result (agents):** `/privacy` and `/ru/privacy` on `feat/privacy-notice` (SEC-09). The code review checked every
  claim against the code; two lines were corrected (15-minute security codes, a home-page promise nothing keeps).
  Email setup (Resend) moved to BACKLOG.

## 2026-11-25: domain bought, full pre-launch verification
- **What he did:** bought `chateaucapitaine.com` on Cloudflare, choosing the cheapest registrar over buying in Vercel.
- **His thinking:** before going live he asked for a full verification of the app: safety, the laws a restaurant site
  falls under, and whether the backend is ready to deploy. He approved fixing the one blocking gap before staff use
  the site.
- **Result (agents):** security audit (FAIL, one real gap: the public layout and inkind.js could load on the staff
  address through a dotted path), readiness review (ready with concerns), axe accessibility scan (0 violations on 11
  pages). Fixed on `fix/site-domain` with ADR-0007; code and security reviews PASS. Privacy notice and Supabase
  backups remain open.

## 2026-11-20: launch accounts checked, no separate staging
- **What he had done:** set up the Château Capitaine Vercel team on Pro, the Supabase project with every table and
  one staff member, and the five Production secrets, in a separate Chrome profile from his personal accounts.
- **His thinking:** he corrected the agents twice: the hosting was already on Pro, and the work belonged on the
  Château account, not his personal one. He kept Supabase on Free because the site stores little data, and approved
  using the existing setup as the pre-launch site instead of a second staging copy.
- **Result (agents):** inspected GitHub, Vercel and Supabase read-only, ran the outside checks on the live site
  (all passed; one wrong claim, that Vercel was not linked to GitHub, came from a stale dashboard tip and was corrected), recorded the state in the release checklist, NEXT and BACKLOG. No code change.

## 2026-11-16: security alerts come to him
- **His thinking:** every security alert should go directly to him, not to the owner.
- **Result:** `SECURITY_ALERT_EMAIL` is set to his address at release (no code change); release checklist, README
  and incident response updated. Uptime (site down) alerts also go to him.

## 2026-11-16: a new domain
- **Found:** launch needs a domain the restaurant controls for the new site.
- **His thinking:** buy a new one, `chateaucapitaine.com`, instead of reusing the old site's domain.
- **Result:** logged in BACKLOG; `site.url` and the staff host switch in the release slice once it is bought.

## 2026-11-16: calls and OpenTable only
- **Found:** the site asked guests to fill in contact and banquet forms, which meant storing guest messages, an inbox
  for staff to watch, and inquiry emails to run.
- **His thinking:** guests should just call or book on OpenTable. He approved removing the forms, then approved the
  agents' plan (ADR, real-database migration, both reviews) as a yes/no.
- **Result (agents):** ADR-0006, branch `feat/calls-only`: forms, inbox, inquiry email and the inquiry tables
  removed; Call and Book now kept everywhere; security alert email kept. Gates green, code and security reviews PASS.
  Not committed yet.

## 2026-11-16: launch roadmap, owner answers, and calls only
- **Found:** he wanted one list of everything needed to launch, and a way to answer the open questions there so
  nothing gets lost between sessions.
- **His thinking:** he answered the menu, neighborhood, parking, subway, delivery, price-range and inKind questions
  himself, and decided the site drops its online inquiry forms: guests call or book on OpenTable. Agents draft the
  privacy notice and the owner approves it.
- **Result (agents):** a private launch roadmap page with saved answers (7 phases), the answers logged in BACKLOG,
  form removal queued as the next ADR. Nothing built yet.

## 2026-11-14: gallery, menu prices, staff guide and a UI audit
- **Found:** clicking through the local site, he saw the gallery looking empty and the photos blurry. He wanted the
  menu prices proven against the real ones, plain steps for staff to sign in and change photos and text, and a full
  UI audit to a brief he supplied.
- **His thinking:** "1080p" meant clear, not blurry. Photos had to be food and venue only, never flyers or images with
  text. He widened the sources beyond Instagram and dropped the 2026-only rule when 2026 held almost nothing but
  flyers. He signed in to Instagram himself so full-size files could be used.
- **Result (agents):** all 174 menu prices match the restaurant's own site (chateaudecapitaine.com); 4 owner
  questions logged. The site's address was wrong and is fixed. 11 sharp restaurant-posted photos replace the blurry
  ones, and empty slots are hidden from guests. `docs/staff-guide.md` and `docs/ui-audit.md` (no critical findings)
  written. Branch `fix/gallery-menu`. Not committed yet.

## 2026-11-14: predeployment security audit and its fixes
- **Found:** before any deployment he wanted the whole app reviewed and audited for security. Midway, one Claude
  account hit its rate limit; he resumed on another account and asked how to continue exactly where it stopped.
- **His thinking:** he approved the plan of independent code and security reviews, then fixing only what breaks
  correctness or security. When the paired builder was unreachable he named which builder session to use. At the
  two-review-round stop he chose to fix the last finding and finish without a third round, with the live-server
  checks moved to staging.
- **Result (agents):** `docs/security-audit.md` (SEC-01 to SEC-10), ADR-0004 (monitoring and response), ADR-0005
  (headers, staff pages kept away from inKind, `ADMIN_HOST`), branch `fix/security-audit`. Reviews PASS WITH CONCERNS,
  fixes in, gates green. Privacy notice (SEC-09) and staging checks still open. Not committed yet.

## 2026-11-13: the vision's open questions answered
- **Found:** the vision draft had 4 guesses that decide what gets built next.
- **His thinking:** about 90% of guests prefer Russian; banquets are the biggest revenue line; analytics is fine if free.
- **Result (agents):** `docs/vision.md` updated: banquets rank first, Russian is treated as the main site, analytics
  added to BACKLOG with research and an ADR first. He then approved counting taps ourselves (free, no cookies):
  ADR-0003, branch `feat/click-counts`. Gates green, code and security reviews PASS. Not committed yet.

## 2026-11-12: the SteamRoller four-session workflow, and the Next.js security bundle
- **Found:** this project ran a one-session workflow, set up by a cloud session earlier the same day, while his
  SteamRoller project runs a tested four-session team.
- **His thinking:** he asked for the same process here, copied from SteamRoller's live files and adapted rather than
  invented, with SteamRoller-only parts left out. He listed which memories carry over. He approved the setup plan,
  including fast-forwarding main onto the cloud session's 5-commit bundle (the agents proposed doing that first so the
  critical Next.js fix came along), and approved the vision draft with its [GUESS] lines still open.
- **Result (agents):** ADR-0001 (four-session workflow, supersedes the one-session version), ADR-0002 (Next.js 16.4.6
  closes two critical and one high advisory). Rules, commands, reviewers, hooks, `scripts/gate.mjs` and
  `scripts/overseer.mjs` ported from SteamRoller; 12 memories adapted. Not committed yet.

## 2026-11-29: staff edit the real page, in English and Russian
- **Found:** the approved editor plan (ADR-0008) only covered the menu, banquets and gallery, went through Preview,
  and left the staff area English only.
- **His thinking:** the owner should tune wording next to the photos he picks, so every non-button text must be
  editable on the real page, live as typed, but guests must see nothing until one "Save and update" click. He caught
  that "live" in the plan could read as the public site changing mid-edit and corrected it before approving. He asked
  for a Russian staff area, and for the list of what the owner still has to provide.
- **Result (agents):** ADR-0009; editor on all seven public pages, EN/RU, one-click publish with a check that two
  staff can't overwrite each other; Russian staff area at `/ru/admin`. Gates green; code, security (Opus) and UI
  reviews run, findings fixed (including a missing security header on `/ru/admin`). Owner email drafted. Editor not
  yet seen in a browser: checked live after the merge, as he approved. Not committed yet.

## 2026-11-30: live editor check finds an Undo bug
- **Found:** in the live check on the staff site (Anthony signed in, approved one real save and undo), Undo put the
  old text back on the site, but the editor still showed the undone change, so the next save would have republished it.
- **His thinking:** approved a real save-and-undo on the live site instead of a no-change save (the button stays off
  with no changes), and fixing it before any staff get logins.
- **Result (agents):** the publish step now resets the editor to what is live, with a test that failed before the
  fix; code and security reviews passed, their two small points fixed. Phone and tablet widths still unchecked.
