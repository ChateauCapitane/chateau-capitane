# Privacy notice: approved text (Anthony, 2026-11-26)

Drafted 2026-11-26 from `docs/privacy-notice-facts.md`, the code at `main` and a clean-browser inventory of
https://www.chateaucapitaine.com (2026-11-25). Laws it is written for: CalOPPA (Cal. Bus. & Prof. Code 22575-22579),
California "Shine the Light" (Civ. Code 1798.83), New York General Business Law 349 (deceptive, and since
2026-02-17 unfair or abusive, practices), the New York SHIELD Act, and the FTC Act section 5. The CCPA does not apply:
revenue is below $26,625,000 (Anthony, 2026-11-26) and no personal information is sold or shared at scale. New York
has no comprehensive privacy law (checked 2026-11-26). The owner, or the owner's lawyer, must approve the text before
the page goes live. **[OWNER]** marks the blanks only the owner can fill. The Russian page must say the same thing.

---

# Privacy notice

**Effective date:** November 26, 2026

This notice explains what information www.chateaucapitaine.com collects, how it is used, and the choices you have.
The website is run by Chateau Capitaine Inc., doing business as Château Capitaine, 2570 Coney Island Ave, Brooklyn,
NY 11223 ("we", "us").

## What we collect

**Nothing you type.** The website has no forms and no guest accounts. To book a table you leave our site for
OpenTable; to reach us you call. We do not ask for your name, email, phone number or payment details on this website.

**Anonymous tap counts.** When you tap "Book now" or a "Call" button, we add one to a daily count for that button and
the page's language (English or Russian). The count holds no information about you or your device.

**Security records.** To stop spam and attacks, our server turns your network (IP) address into a code made with a
secret key, and stores the code instead of the address. The code can't be read back as an address, but someone holding
the key could check whether a known address matches it, so the key stays on our server. We keep the code for up to
about 15 minutes to limit repeated requests, and with security event counts for up to 30 days. If the code is part of
a security incident, that record is kept while the incident is open and for up to 12 months after it is closed. If a
network is blocked for abuse, the block record is kept for up to 12 months. We never store your IP address itself in
these records.

**Technical data handled by our hosting provider.** Like every website, our host (Vercel) receives the technical
details your browser sends, such as your IP address, browser type and the page requested, in order to deliver the
site and protect it. Vercel processes this on our behalf under its own terms.

## Other companies on our pages

Some features on our pages are provided by other companies. They can collect information directly from your browser
under their own privacy policies, and they may be able to recognize your browser across other websites over time:

- **inKind** runs the restaurant's rewards program. Its pop-up on our public pages may invite you to join, and if you
  do, you give your details to inKind. inKind sets cookies on our site (for example `device_id`, kept for about one
  year, and `session_id`). inKind does not pass your sign-up details to the restaurant; inKind handles them under
  its own privacy policy at inkind.com.
- **Google Maps** shows our location on the contact page. Google receives your IP address and browser details when
  the map loads, along with the fonts the map uses. See Google's privacy policy at policies.google.com.
- **OpenTable** handles every booking. When you tap "Book now" you leave our site, and OpenTable's privacy policy
  applies to anything you give it.

## Cookies

Our own code sets no cookies on the public pages. The cookies you may see come from inKind (above). A sign-in cookie
is used only on our separate staff website. You can block or delete cookies in your browser settings; the menu, hours,
call and booking links work without them.

## How we use information

We use the tap counts to see how often guests tap Book now and Call, by day and language, and the security records to keep the website
safe and available. We do not sell personal information, we do not share it for targeted advertising, and we do not
disclose it to other companies for their own direct marketing.

## Service providers

Vercel (website hosting) and Supabase (our database) store and process the information above for us, in the United
States. They may use it only to provide their services to us.

## Do Not Track

Our website does not change its behaviour when your browser sends a Do Not Track or similar signal, because our own
code does not track you across websites. The other companies listed above decide for themselves how they respond.

## Children

This website is for a restaurant and bar and is not directed at children. We do not knowingly collect personal
information from anyone under 18.

## Security

We protect the website with encrypted connections (HTTPS) and limited, monitored access for staff. No website can
promise perfect security. If a breach ever affects personal information we hold, we will give the notice the law
requires.

## Your choices and requests

Because the website does not collect your name, email or phone number, we usually hold nothing that identifies you.
If you have a question or a request about your information, email **chateaudecapitaine4@gmail.com** or call
**(718) 339-2800**. For details you gave inKind, Google or OpenTable, contact that company.

## California residents

This notice is written to meet the California Online Privacy Protection Act. We do not disclose personal information
to third parties for their direct marketing purposes (California Civil Code 1798.83).

## Changes to this notice

If we change this notice, we will post the new version on this page with a new effective date.

---

## Notes for the owner and the build (not part of the notice)

1. Filled 2026-11-26: legal name "Chateau Capitaine Inc" from the NY State Liquor Authority active licence list (data.ny.gov, licence 0340-26-140170); inKind keeps sign-ups (Anthony). If that ever changes,
   if inKind passes sign-ups to the restaurant for offers, the "How we use information" paragraph changes too.
2. The cookie names come from one browser check (2026-11-25). The `device_id` and `session_id` cookies were not set
   by our code; that they come from inKind is inferred (it is the only other script on the page) and must be
   confirmed with inKind.
3. inKind's pop-up fails on the new domain (its API refuses `chateaucapitaine.com`). The restaurant asks inKind to
   add the domain; until then the notice is still accurate, since the script and its cookies still load.
4. The home-page "30 days" promise was dropped after review (nothing implements it).
5. Built as `/privacy` and `/ru/privacy` with a footer link (EN and RU, no em dashes, `site.ts` for the address,
   phone and email). The footer link and the page go live together, after approval.
