# Staff guide: signing in and changing the website

For restaurant staff. Plain steps, no technical knowledge needed. Facts come from the admin pages in
`src/app/[lang]/(staff)/admin/` and `supabase/README.md` (2026-11-14).

> Not live yet. Staff sign-in works once the website is connected to its database on the real host (release
> checklist, B12). On a local copy the sign-in page shows but cannot sign anyone in.

## 1. Getting an account (once per person)

Staff accounts are by invitation only; nobody can sign up on the website.

1. The owner (or whoever runs the Supabase account) invites the person by email: Supabase dashboard,
   **Authentication → Users → Invite**.
2. The owner then gives that person access with one line in the Supabase SQL editor (steps in
   `supabase/README.md`, "Setup at provisioning"). Role is `staff`, or `owner` for the owner.
3. The person opens the invitation email, clicks the link and chooses a password (at least 12 characters, typed twice).

Forgot your password? There is no "forgot password" button yet. Ask the owner to send a reset email from the
Supabase dashboard; the link opens the same "choose a password" page.

To remove someone: the owner deletes their access line (README, "Revoke"). They are locked out on their next click.

## 2. Signing in

1. Go to the website's address followed by `/admin` (for example `<website address>/admin`). Once a separate staff
   address such as `admin.<website address>` is set up, use that one instead.
2. Enter your **Email** and **Password**, then **Sign in**.
3. Too many wrong tries from one network (10 in 15 minutes) pause sign-in for a while. Wait and try again.
4. When done, click **Sign out**, especially on a shared computer.

The staff pages are in English and Russian (switch at the top right) and are hidden from search engines.

## 3. What you can change, and how

Open **Website content** from the dashboard and click the page you want to change: Home, About, Contact, Reviews,
Menu, Banquets or Gallery. You see the real page, with the header and footer.

**The routine:** click any text → type in the box that opens (the page changes as you type) → **Done** → when the
page looks right, click **Save and update** at the bottom. Guests see the change from the next page load; until you
click it, nothing changes for them. Leaving with unsaved changes asks you first.

- **English / Russian** switch above the page: in Russian you type the Russian wording, including dish names. Prices,
  hours and photos are changed in English, because they are the same in both.
- **Dishes, sections, packages, courses, photos:** the box for an item has **Move up**, **Move down** and **Delete**;
  the **Add** buttons sit where the new item goes. A new dish needs a price (in dollars, for example `18` or `2.50`)
  or a price note ("each", "Market price") before it can be saved.
- **Hours:** first day, last day, opening and closing time.
- **Photos:** **Add photo** or **Replace photo**, then the date taken (required), an optional link to the original
  post, and what the photo shows (read aloud to blind visitors). Real photos of the restaurant only.
- **If someone else saved first**, you get a message to reload the page; your changes are not mixed with theirs.

**Photos:** JPEG, PNG or WebP, at most 3.5 MB, at least 400 pixels on the short side. Aim for 1080 pixels or more so
it looks sharp. The website resizes and crops it to the slot's shape for you. Use real photos of the restaurant only.
iPhone photos work when uploaded from the phone. Removed photos can take about 2 hours to disappear everywhere.

**Made a mistake?** Click **Undo last publish** at the top of Website content: the version that was on the website
before goes back at once. For an older one, look under **Versions** (the live one has a gold border): **Put on
website** puts it back at once, and **Edit from this version** starts from it.

## 4. What staff cannot change (ask the developer)

- Buttons and links, the phone number, address, the OpenTable "Book now" link and the lunch rule (three courses,
  beverages not included). These are fixed on purpose, so a typo can't break calling or booking.
- Sentences built around a price, name or date (their numbers change through the menu and hours), guest reviews and
  the privacy notice.

## 5. Other staff pages

- **Counts** (on the dashboard): Book now and Call taps for the last 6 months,
  English and Russian.
- **Security** (owner only): alerts about suspicious activity, blocking a network. See
  `docs/incident-response.md`.
