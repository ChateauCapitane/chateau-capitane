const timeFormats = {
  en: new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" }),
  ru: new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" }),
};
/** Restaurant-local (Brooklyn) time for staff screens, in the page language. */
export const formatTime = (iso: string, locale: "en" | "ru" = "en") => timeFormats[locale].format(new Date(iso));
