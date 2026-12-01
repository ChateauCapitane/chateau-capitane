import type { Locale } from "./locales";

/**
 * Every fixed sentence and label on the public site, in English. ru.ts must provide the same keys
 * (the type below enforces it). Menu, banquet and gallery text lives in src/lib/data and is translated
 * through content-ru.ts instead. Functions take the live values (prices, names) so they stay correct
 * when staff edit them. Client components only receive plain strings from their server parents.
 */
/** A block of the privacy notice: an optional heading, paragraphs and an optional bullet list. `**x**` is bold, `x` in backticks is code. */
export type PrivacySection = { h?: string; p: string[]; ul?: string[] };

export const en = {
  htmlLang: "en",
  ogLocale: "en_US",
  /** What the language button offers, shown on the English pages. */
  otherLanguage: { code: "ru" as Locale, short: "RU", name: "Русский", title: "Читать по-русски" },

  skipToContent: "Skip to content",
  nav: {
    menu: "Menu",
    privateEvents: "Private Events",
    gallery: "Gallery",
    about: "About",
    contact: "Contact",
    testimonials: "Testimonials",
    privacy: "Privacy",
  },
  aria: { main: "Main", mobile: "Mobile", footer: "Footer", openMenu: "Open menu", closeMenu: "Close menu" },
  header: {
    call: "Call",
    callAria: (phone: string) => `Call ${phone}`,
  },
  cta: {
    bookNow: "Book now",
    bookSr: " on OpenTable (opens in a new tab)",
    call: (phone: string) => `Call ${phone}`,
    seeMenu: "See the menu",
    seeBanquets: "See banquet menus",
  },
  footer: { hours: "Hours", explore: "Explore", copyright: (year: number, name: string) => `© ${year} ${name}` },
  info: {
    findUs: "Find us",
    getDirections: "Get directions",
    hours: "Hours",
    dining: "Dining",
    lunchSpecial: "Lunch special",
  },
  mapTitle: (name: string, address: string) => `Map showing ${name} at ${address}`,
  photoToCome: (label: string) => `Photo to come: ${label}`,

  home: {
    eyebrow: "Russian & seafood restaurant, Coney Island Avenue, Brooklyn",
    titleLine1: "A father’s recipes,",
    titleLine2: "a son’s kitchen.",
    intro:
      "Chef Stanley learned to cook in his father Alik’s kitchen. Oysters and caviar, grilled fish, pelmeni and borscht, Russian banquets, and a weekday lunch special.",
    lunch: {
      eyebrow: "Lunch special",
      titleBefore: "Three courses for",
      note: "One from each course. Beverages not included.",
      andMore: (count: number) => `and ${count} more`,
      fullMenu: "Full lunch menu",
    },
    signature: {
      eyebrow: "Signature dishes",
      intro: "Three dishes from today’s menu.",
      title: "What the family cooks",
      dishes: [
        {
          name: "Chilean Sea Bass with Creamy Polenta",
          note: "Served on creamy polenta with Brussels sprouts.",
          photo: "Chilean sea bass on creamy polenta with Brussels sprouts",
        },
        {
          name: "Chalakhach chicken tabaka",
          note: "Chicken pressed flat and pan-fried until the skin crisps.",
          photo: "Chicken tabaka with mashed potatoes and pickled red onion",
        },
        {
          name: "Salmon Tartare",
          note: "Topped with red caviar, with avocado, mango and cucumber.",
          photo: "Salmon tartare with red caviar, avocado, mango and cucumber",
        },
      ],
    },
    teaser: {
      eyebrow: "Private events",
      intro: (lowest: number, highest: number) =>
        `All-inclusive set menus from $${lowest} to $${highest} a head, brought out course by course in our private rooms.`,
      title: "Your party, our rooms.",
    },
    visit: {
      eyebrow: "Hours & location",
      intro: "Open Wednesday through Sunday. Call ahead for larger parties.",
      title: "Visit us",
    },
  },

  menu: {
    title: "Menu",
    intro:
      "Seafood from the raw bar to the grill, the Russian dishes Chef Alik passed down, and steaks cut to order. A few prices change with the season, and we’ll always tell you before you order.",
    lunchTitle: "Lunch special",
    lunchNote: "Three courses. Choose one from each. Beverages not included.",
    sections: "Menu sections",
    policies: "Dining policies",
  },

  events: {
    eyebrow: "Private events",
    title: "Banquets in our own rooms",
    intro: (lowest: number, highest: number) =>
      `Birthdays, anniversaries, memorials, christenings. Every package is all-inclusive and priced per person, from $${lowest} to $${highest}, with the cold table, hot appetizers, entrées, and dessert brought out course by course.`,
    roomPhoto: "Private dining room set for a banquet",
    bookingTitle: "Booking your date",
    booking:
      "Room capacity, minimum guest counts, and the deposit depend on the date and the room, so we handle those on the phone rather than publishing one number that won’t fit your party. Call us with your date and headcount and we’ll tell you what fits. Banquets are exempt from the corkage fee.",
    packages: "Banquet packages",
    elseTitle: "Something else in mind?",
    else: "These are the packages we run most often, not a closed list. If your party needs something different, such as dietary restrictions, a smaller group, or a menu built around one dish, call us and we’ll put it together.",
    perPerson: "Per person, all-inclusive",
    minGuests: (count: number) => `Minimum ${count} guests.`,
    packageLabel: (name: string, price: number) => `${name}, $${price} per person`,
  },

  about: {
    eyebrow: "About",
    title: "Like father, like son",
    intro: (name: string) =>
      `${name} is a bar and grill on Coney Island Avenue, serving weekday lunch specials, seafood, and Russian-style banquets in rooms we keep for private parties. Locals and visitors both, most nights.`,
    chefPhoto: "Chef Stanley in the kitchen",
    twoKitchens: "Two kitchens, one family",
    p1: "In Brooklyn restaurants, family runs through the kitchen more often than not: people cooking the dishes they grew up eating, taught by the people who made them first.",
    p2: "Running this one is Stanley, son and protégé of Chef Alik of Chateau De Alik. What he took from his father’s kitchen shows up across the menu, and what he added himself is mostly seafood: the raw bar, the whole fish, and the lobster and crab on our banquet tables.",
    roomPhoto: "The dining room on a full night",
    caviarPhoto: "Red caviar served with blini and accompaniments at a banquet table",
    quote:
      "“The emphasis is on the quality of the product, but we wanted to present it in an approachable format, so people could come in and enjoy a few times a week. We wanted it to be a home away from home.”",
    quoteBy: "Chef Stan",
    p3: "That’s the measure we cook to. Not a room you visit once for an occasion, but one you come back to on a Wednesday because the soup is good and someone knows your name.",
    p4: "Alongside the daily soups and lunch specials, the dinner menu keeps Chef Alik’s own favorites: pickled tomatoes, chalakhach chicken tabaka, and roasted duck in fruit sauce.",
  },

  contact: {
    eyebrow: "Reservations & directions",
    title: "Contact",
    intro:
      "Book your table on OpenTable. For banquets or any other question, call us.",
    visitTitle: "Visit or call",
    faqTitle: "Good to know before you come",
    faqLunchQ: "Is there a weekday lunch special?",
    faqLunchA: (price: number, hours: string) =>
      `Yes: three courses for $${price}, ${hours}. Beverages are not included.`,
    faqPartiesQ: "Do you host private parties?",
    faqPartiesBefore: "Yes, in private rooms with all-inclusive Russian-style banquet packages. See ",
    faqPartiesLink: "banquets",
    faqPartiesAfter: (phone: string) => `, or call ${phone}.`,
    faqMinimumsQ: "Minimums and corkage",
  },

  gallery: {
    eyebrow: "Photographs",
    title: "Gallery",
    intro: "The tables we set for parties, and what comes out of the kitchen.",
  },

  testimonials: {
    eyebrow: "Testimonials",
    title: "What guests say",
    intro: "Collected from guests who have eaten here and celebrated here. The most recent reviews live on Yelp.",
    note: "",
    recentTitle: "Eaten with us recently?",
    recent:
      "We read everything. Leaving a review on Yelp is the quickest way to reach us and anyone deciding where to eat tonight.",
    writeReview: "Write a review on Yelp",
    tellUs: "Tell us directly",
  },

  privacy: {
    title: "Privacy notice",
    effectiveLabel: "Effective date:",
    effective: "November 26, 2026",
    sections: (c: { address: string; email: string; phone: string; name: string }): PrivacySection[] => [
      {
        p: [
          `This notice explains what information www.chateaucapitaine.com collects, how it is used, and the choices you have. The website is run by Chateau Capitaine Inc., doing business as ${c.name}, ${c.address} ("we", "us").`,
        ],
      },
      {
        h: "What we collect",
        p: [
          "**Nothing you type.** The website has no forms and no guest accounts. To book a table you leave our site for OpenTable; to reach us you call. We do not ask for your name, email, phone number or payment details on this website.",
          "**Anonymous tap counts.** When you tap \"Book now\" or a \"Call\" button, we add one to a daily count for that button and the page's language (English or Russian). The count holds no information about you or your device.",
          "**Security records.** To stop spam and attacks, our server turns your network (IP) address into a code made with a secret key, and stores the code instead of the address. The code can't be read back as an address, but someone holding the key could check whether a known address matches it, so the key stays on our server. We keep the code for up to about 15 minutes to limit repeated requests, and with security event counts for up to 30 days. If the code is part of a security incident, that record is kept while the incident is open and for up to 12 months after it is closed. If a network is blocked for abuse, the block record is kept for up to 12 months. We never store your IP address itself in these records.",
          "**Technical data handled by our hosting provider.** Like every website, our host (Vercel) receives the technical details your browser sends, such as your IP address, browser type and the page requested, in order to deliver the site and protect it. Vercel processes this on our behalf under its own terms.",
        ],
      },
      {
        h: "Other companies on our pages",
        p: [
          "Some features on our pages are provided by other companies. They can collect information directly from your browser under their own privacy policies, and they may be able to recognize your browser across other websites over time:",
        ],
        ul: [
          "**inKind** runs the restaurant's rewards program. Its pop-up on our public pages may invite you to join, and if you do, you give your details to inKind. inKind sets cookies on our site (for example `device_id`, kept for about one year, and `session_id`). inKind does not pass your sign-up details to the restaurant; inKind handles them under its own privacy policy at inkind.com.",
          "**Google Maps** shows our location on the contact page. Google receives your IP address and browser details when the map loads, along with the fonts the map uses. See Google's privacy policy at policies.google.com.",
          "**OpenTable** handles every booking. When you tap \"Book now\" you leave our site, and OpenTable's privacy policy applies to anything you give it.",
        ],
      },
      {
        h: "Cookies",
        p: [
          "Our own code sets no cookies on the public pages. The cookies you may see come from inKind (above). A sign-in cookie is used only on our separate staff website. You can block or delete cookies in your browser settings; the menu, hours, call and booking links work without them.",
        ],
      },
      {
        h: "How we use information",
        p: [
          "We use the tap counts to see how often guests tap Book now and Call, by day and language, and the security records to keep the website safe and available. We do not sell personal information, we do not share it for targeted advertising, and we do not disclose it to other companies for their own direct marketing.",
        ],
      },
      {
        h: "Service providers",
        p: [
          "Vercel (website hosting) and Supabase (our database) store and process the information above for us, in the United States. They may use it only to provide their services to us.",
        ],
      },
      {
        h: "Do Not Track",
        p: [
          "Our website does not change its behaviour when your browser sends a Do Not Track or similar signal, because our own code does not track you across websites. The other companies listed above decide for themselves how they respond.",
        ],
      },
      {
        h: "Children",
        p: [
          "This website is for a restaurant and bar and is not directed at children. We do not knowingly collect personal information from anyone under 18.",
        ],
      },
      {
        h: "Security",
        p: [
          "We protect the website with encrypted connections (HTTPS) and limited, monitored access for staff. No website can promise perfect security. If a breach ever affects personal information we hold, we will give the notice the law requires.",
        ],
      },
      {
        h: "Your choices and requests",
        p: [
          `Because the website does not collect your name, email or phone number, we usually hold nothing that identifies you. If you have a question or a request about your information, email **${c.email}** or call **${c.phone}**. For details you gave inKind, Google or OpenTable, contact that company.`,
        ],
      },
      {
        h: "California residents",
        p: [
          "This notice is written to meet the California Online Privacy Protection Act. We do not disclose personal information to third parties for their direct marketing purposes (California Civil Code 1798.83).",
        ],
      },
      {
        h: "Changes to this notice",
        p: [
          "If we change this notice, we will post the new version on this page with a new effective date.",
        ],
      },
    ],
  },
  notFound: {
    title: "Page not found",
    heading: "This page has moved on",
    intro:
      "The page you were after isn’t here. The menu and our banquet packages are the two people usually want.",
  },

  meta: {
    defaultTitle: (name: string) => `Russian Seafood Restaurant in Brooklyn | ${name}`,
    siteDescription:
      "Russian and seafood restaurant on Coney Island Avenue in Brooklyn: oysters, caviar, grilled fish, pelmeni, a weekday lunch special, and private Russian-style banquets.",
    homeDescription: (price: number, lunchHours: string) =>
      `Oysters, caviar, grilled fish and Russian banquets on Coney Island Ave, Brooklyn. $${price} three-course lunch, ${lunchHours}. Reserve online.`,
    menuTitle: "Brooklyn Seafood & Russian Menu",
    menuDescription: (price: number, lunchHours: string) =>
      `Oysters, red caviar, smoked sturgeon, pelmeni, borscht and grilled meats. Brooklyn menu with prices and a $${price} three-course lunch, ${lunchHours}.`,
    eventsTitle: (lowest: number, highest: number) => `Banquet Hall in Brooklyn, $${lowest} to $${highest}`,
    eventsDescription: (lowest: number, highest: number) =>
      `All-inclusive Russian-style banquets in private rooms on Coney Island Ave, Brooklyn. Birthdays, memorials, christenings. $${lowest} to $${highest} per person.`,
    contactTitle: "Reservations, Hours & Directions",
    contactDescription: (address: string, hours: string, phone: string) =>
      `${address}. Open ${hours}. Reserve on OpenTable or call ${phone} for banquets and large parties.`,
    aboutTitle: "Chef Stanley & Our Family Kitchen",
    aboutDescription:
      "Chef Stanley learned to cook from his father, Alik of Chateau De Alik. The story behind the seafood, the banquets, and the Brooklyn dining room.",
    privacyTitle: "Privacy notice",
    privacyDescription: "What information this website collects, how it is used and the choices you have.",
    galleryTitle: "Gallery",
    galleryDescription:
      "Photographs of the dining room, the private banquet rooms, and the food at Château Capitaine in Brooklyn.",
    testimonialsTitle: "Guest Reviews of Dinners & Banquets",
    testimonialsDescription:
      "Guest reviews of dinners, birthdays, anniversaries, and banquets at Château Capitaine in Brooklyn, plus where to read our latest reviews on Yelp.",
    notFoundTitle: "Page not found",
    shareAlt: (name: string) =>
      `${name}, seafood and Russian-style banquets on Coney Island Avenue in Brooklyn`,
  },

  schema: {
    description:
      "Russian and seafood restaurant on Coney Island Avenue in Brooklyn: oysters, caviar, grilled fish, pelmeni, a weekday lunch special, and private Russian-style banquets.",
    lunchOffer: "Weekday three-course lunch special (soup, salad, entrée; beverages not included)",
    reserve: (name: string) => `Reserve a table at ${name}`,
  },

  /** Staff pages (/admin and /ru/admin). Not editable by staff (blocked in document.ts). Messages the database or validation produce stay English. */
  admin: {
    title: "Staff",
    header: { signOut: "Sign out", language: "Language" },
    roles: { owner: "owner", staff: "staff" },
    login: {
      title: "Sign in",
      intro: "For invited restaurant staff only.",
      reasons: {
        "signed-out": "Your session ended. Please sign in again.",
        "logged-out": "You are signed out.",
        unavailable: "Staff sign-in is unavailable right now. Please try again shortly.",
      },
    },
    confirm: {
      resetTitle: "Reset password",
      welcomeTitle: "Welcome",
      introValid: "Choose a password to finish signing in.",
      introInvalid: "This link is not valid. Ask the owner for a new one.",
    },
    form: {
      email: "Email", password: "Password", signIn: "Sign in", wait: "Please wait…",
      savePassword: "Save password and sign in", newPassword: "New password (at least 12 characters)", repeatPassword: "Repeat password",
    },
    auth: {
      unavailable: (phone: string) => `Staff sign-in is unavailable right now. Please try again later or call ${phone}.`,
      refused: "That email and password do not match a staff account.",
      tooMany: (minutes: number) => `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`,
      linkInvalid: "This link is not valid. Ask the owner for a new one.",
      linkExpired: "This link has expired or was already used. Ask the owner for a new one.",
      passwordRejected: "That password was not accepted (too weak or recently used). The link is now used up; ask the owner for a new one.",
      notStaff: "This account does not have staff access.",
      passwordShort: (minimum: number) => `Use at least ${minimum} characters.`,
      passwordLong: "That password is too long. Use a shorter one.",
      passwordMismatch: "The two passwords do not match.",
    },
    dashboard: {
      title: "Dashboard",
      signedInAs: (email: string, role: string) => `Signed in as ${email} (${role})`,
      staffMember: "staff member",
      areas: "Areas",
      live: (version: number) => `Live: version ${version}`,
      liveBuiltIn: "Live: built-in",
      draftNotPublished: "Draft not published",
      content: { title: "Website content", hint: "Edit, preview, publish or undo." },
      menu: { title: "Menu and hours", hint: "Dishes, prices, lunch special." },
      banquet: { title: "Banquet packages", hint: "Courses and price per person." },
      gallery: { title: "Gallery", hint: "Add or replace photos." },
      security: { title: "Security", hint: "Signs of attacks, blocks." },
      taps: { title: "Guest taps", hint: "Book now and Call, by month." },
      tapsTitle: "Guest taps by month",
      tapsNote: "Taps on the website buttons, not completed bookings or calls. New York time.",
      none: "No taps recorded yet.",
      month: "Month", bookNow: "Book now (EN / RU)", call: "Call (EN / RU)",
      tapsUnavailable: "The monthly counts are unavailable right now.",
    },
    security: {
      title: "Security",
      back: "Dashboard",
      intro: "Signs of attacks on the website. A block on one network ends by itself.",
      emergency: "The emergency stop is on: no block applies right now, and new ones are refused.",
      incidents: "Incidents",
      unavailable: "Incidents are unavailable right now. Please try again shortly.",
      none: "No incidents recorded.",
      notices: {
        created: "Done. It stays in force until the time shown, or until you lift it.",
        lifted: "Lifted. It no longer applies.",
        not_active: "That action had already ended.",
        updated: "Status saved.",
        not_found: "That incident no longer exists.",
        conflict: "Another active incident already covers this rule and network, so this one cannot be reopened.",
        invalid: "That request was not valid. Nothing was changed.",
        unavailable: "That could not be done right now. Please try again shortly.",
        "refused-disabled": "The emergency stop is on, so new actions are refused.",
        "refused-bad_expiry": "Choose between 1 and 24 hours.",
        "refused-incident_not_active": "That incident is closed. Reopen it first.",
        "refused-unattributed": "This incident has no known network, so there is nothing to block.",
        "refused-invalid_subject": "This incident has no network that can be blocked.",
        "refused-not_incident_subject": "That network does not belong to this incident.",
        "refused-own_network": "That is your own network. Blocking it would lock you out.",
        "refused-too_many_blocks": "Twenty blocks are already active. Lift one first.",
        "refused-rate_limited": "Twenty actions were taken in the last hour. Try again later.",
      } as Record<string, string>,
      test: "(test)",
      severity: (level: string) => `${level} severity`,
      firstLast: "First and last seen",
      to: "to",
      counts: "Counts",
      countsNone: "none",
      peak: (minutes: number) => `(last ${minutes} minutes at its peak)`,
      network: "Network",
      notTied: "Not tied to one network",
      networkId: (id: string) => `Network ${id}`,
      mayBe: "What it may be",
      check: "What to check",
      until: (kind: string, time: string, outcome: string) => `${kind} until ${time} (${outcome})`,
      lift: "Lift",
      liftLabel: (kind: string, id: string) => `Lift ${kind} on ${id}`,
      hours: "Hours (1 to 24)",
      block: "Block this network",
      status: "Status",
      saveStatus: "Save status",
      words: {
        open: "open", investigating: "investigating", contained: "contained", resolved: "resolved", false_positive: "false positive",
        low: "low", medium: "medium", high: "high", critical: "critical",
        active: "active", lifted: "lifted", expired: "expired", block_subject: "block network",
      } as Record<string, string>,
    },
    preview: {
      eyebrow: "Staff · Preview",
      version: (id: string) => `Version ${id}`,
      back: "Website content",
      chip: "Preview, not public",
      hint: "Publish or put this version on the website from the content page.",
      nav: "Preview pages",
      tabs: { menu: "Menu", events: "Private events", gallery: "Gallery", hours: "Hours" },
      invalid: "This version does not pass the current checks and cannot be previewed or published.",
      unavailable: "The preview is unavailable right now. Please try again shortly.",
      dining: "Dining",
      lunch: "Lunch special",
    },
    steps: { label: "How changes go live", edit: "Edit draft", preview: "Preview", publish: "Publish", done: "(done)" },
    content: {
      /** The website content page (server only). */
      page: {
        notices: {
          saved: "Draft saved. It is not on the website until you publish it.",
          published: "Published. The website shows it from the next page load.",
          restored: "That version is now the draft. Publish it when ready.",
          "published-draft-stale": "Published. Reload before editing: the editor may still show the older version.",
          stale: "Someone else saved changes first. Nothing was changed; check the draft below.",
          invalid: "That version does not pass the current checks, so it cannot be used. Edit the draft instead.",
          "not-found": "That version no longer exists.",
          unavailable: "That could not be done right now. Please try again shortly.",
        } as Record<string, string>,
        status: "Status", onWebsite: "On the website", builtIn: "The original built-in content",
        version: (id: number) => `Version ${id}`, versionOf: (id: number) => `version ${id}`,
        sameAsWebsite: "(same as the website)", draft: "Draft", draftNotPublished: "Draft, not published", noChanges: "No changes yet",
        previewDraft: "Preview draft", publishDraft: "Publish draft", undo: "Undo last publish",
        undoHint: (id: number) => `Puts version ${id} back on the website.`,
        firstPublished: "This is the first published version. To change it, edit and publish again.",
        groups: { pages: "Page text, English and Russian", menu: "Menu and hours", banquet: "Banquet packages", gallery: "Gallery" },
        tiles: {
          home: { title: "Home page", hint: "Headings, introduction, signature dishes, footer" },
          about: { title: "About page", hint: "The family story and the chef's quote" },
          contact: { title: "Contact page", hint: "Headings and questions" },
          testimonials: { title: "Testimonials page", hint: "Headings and the Yelp invitation" },
          menu: "Menu page", events: "Private events page", gallery: "Gallery page",
        },
        menuHint: (sections: number) => `Hours, lunch special, ${sections} menu sections, policies`,
        eventsHint: (packages: number) => `${packages} packages`,
        galleryHint: (photos: number) => `${photos} photos`,
        fixedNote: "Phone, OpenTable link and lunch rules (three courses, beverages not included) are fixed.",
        versions: "Versions", putBackHint: "Put on website: guests see that version from the next page load.",
        noVersions: "No saved versions yet.", preview: "Preview", putOnWebsite: "Put on website", editFrom: "Edit from this version",
        history: "Publishing history",
        historyLine: (at: string, id: number, by: string) => `${at} · version ${id} published by ${by}`,
      },
      unavailable: "That could not be saved right now. Please try again shortly.",
      stale: "Someone else saved changes while you were editing. Nothing was saved; copy anything you need, then reload this page.",
      tooLarge: "The content is too large.",
      notPublished: "Your changes were saved as a draft but not published. Please try Save and update again.",
      choosePhoto: "Choose a photo.",
      dateTaken: "The date taken",
      sourceLink: "The source link",
      libraryFull: "The photo library is full (500 photos). Ask the site owner to clear unused photos.",
    },
    /** The staff page editor. Plain strings only: the whole group is passed to the browser. */
    editor: {
      eyebrow: "Staff · Edit",
      pages: { home: "Home page", about: "About page", contact: "Contact page", testimonials: "Testimonials page",
        menu: "Menu and hours", events: "Banquet packages", gallery: "Gallery" },
      unavailable: "Content editing is unavailable right now. Please try again shortly.",
      hint: "Click any text or photo to change it. The page changes as you type; guests see it after Save and update.",
      fixed: "Buttons, links, phone, address, the OpenTable link and the lunch rules are fixed.",
      language: "Language being edited", english: "English", russian: "Russian",
      englishHint: "Prices, hours, photos and lists are changed here.",
      russianHint: "Type the Russian for each text. Prices, hours and photos are changed in English.",
      save: "Save and update", saving: "Saving…", notSaved: "Changes not saved yet.", live: "Live on the site.",
      edit: "Edit", done: "Done", cancel: "Cancel", optional: "(optional)",
      replacePhoto: "Replace photo", addPhoto: "Add photo", moveUp: "Move up", moveDown: "Move down",
      remove: { section: "Delete section", dish: "Delete dish", policy: "Delete policy", package: "Delete package",
        course: "Delete course", photo: "Delete photo", option: "Delete option", entry: "Delete" },
      photo: "Photo", photoShows: "What the photo shows", dateTaken: "Date taken", source: "Where it came from (optional link)",
      add: { photo: "Add photo", gallerySection: "Add gallery section", option: "Add option", menuSection: "Add menu section",
        policy: "Add dining policy", dish: "Add dish", package: "Add package", course: "Add course", price: "Add price" },
      upload: "Upload", uploading: "Uploading…",
      leave: "You have changes that are not saved. Leave without saving?",
      firstDay: "First day", lastDay: "Last day", opens: "Opens", closes: "Closes",
      weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      labels: {
        lunchOption: "Lunch option", diningPolicy: "Dining policy", dish: "Dish", summary: "Summary", courseName: "Course name",
        eyebrow: "Small heading", title: "Heading", titleLine1: "Heading, first line", titleLine2: "Heading, second line",
        intro: "Introduction", name: "Name", note: "Note", quote: "Quote", quoteBy: "Quote by",
        diningHours: "Dining hours", lunchHours: "Lunch special hours", lunchPrice: "Lunch special price, whole dollars",
        description: "Description", price: "Price, dollars", priceNote: "Price note, shown after or instead of the price",
        sectionName: "Section name", packageName: "Package name", minGuests: "Minimum guests",
        pricePerPerson: "Price per person, whole dollars", photoShows: "What the photo shows", caption: "Caption",
        paragraph: "Paragraph", text: "Text", photo: "Photo",
      },
    },
    photoInput: {
      tooBig: "This photo is still over 3.5 MB after shrinking. Choose a smaller one.",
      resized: "Resized to {w} × {h} pixels before upload.",
    },
  },
};

export type Dictionary = typeof en;
