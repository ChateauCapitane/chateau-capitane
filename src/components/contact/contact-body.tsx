import Link from "next/link";

import { copy, field, type PageCopy } from "@/components/admin/page-editor/fields";
import { ContactInfo } from "@/components/contact/contact-info";
import { MapEmbed } from "@/components/contact/map-embed";
import { Container } from "@/components/layout/container";
import { linkClasses } from "@/components/ui/styles";
import { PageHeader } from "@/components/ui/page-header";
import { BookCtaView } from "@/components/ui/book-cta-view";
import { formatHours, site } from "@/lib/data/site";
import { localePath } from "@/lib/i18n/locales";
import type { SiteContent } from "@/lib/server/content/document";

/** The contact page for one language; also rendered by the staff page editor. The lunch answer and the
 * text around the banquets link are built with live values (price, hours, phone) and stay fixed. */
export function ContactBody(props: PageCopy & { content: SiteContent }) {
  const { t: dictionary, translate, locale, editable, content: { hours, lunchSpecialPrice, menuNotes } } = props;
  const t = dictionary.contact;
  return (
    <Container className="pb-20 pt-14 md:pb-28 md:pt-20">
      <PageHeader
        eyebrow={copy(editable, "contact.eyebrow", t.eyebrow)}
        title={copy(editable, "contact.title", t.title)}
        intro={copy(editable, "contact.intro", t.intro)}
      />

      <BookCtaView className="mt-8" locale={locale} />

      <div className="mt-16 md:mt-20">
        <div className="bg-ink-800 px-6 py-10 sm:px-8">
          <h2 className="font-serif text-2xl tracking-tight text-ivory sm:text-3xl">
            {copy(editable, "contact.visitTitle", t.visitTitle)}
          </h2>
          <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-12">
            <ContactInfo {...props} hours={hours} columns={1} className="min-w-0" />
            <div className="min-w-0">
              <MapEmbed locale={locale} />
            </div>
          </div>
        </div>
      </div>

      <section className="mt-16 max-w-3xl md:mt-20">
        <h2 className="font-serif text-2xl tracking-tight text-ivory sm:text-3xl">
          {copy(editable, "contact.faqTitle", t.faqTitle)}
        </h2>
        <div className="mt-8 space-y-6 leading-7 text-ivory-muted">
          <div>
            <h3 className="text-lg text-ivory">{copy(editable, "contact.faqLunchQ", t.faqLunchQ)}</h3>
            <p>
              {t.faqLunchA(lunchSpecialPrice, formatHours(hours.lunchSpecial, locale))}
            </p>
          </div>
          <div>
            <h3 className="text-lg text-ivory">{copy(editable, "contact.faqPartiesQ", t.faqPartiesQ)}</h3>
            <p>
              {t.faqPartiesBefore}
              <Link href={localePath(locale, "/private-events")} className={linkClasses}>
                {t.faqPartiesLink}
              </Link>
              {t.faqPartiesAfter(site.phone.display)}
            </p>
          </div>
          <div>
            <h3 className="text-lg text-ivory">{copy(editable, "contact.faqMinimumsQ", t.faqMinimumsQ)}</h3>
            <ul className="list-inside list-disc">
              {menuNotes.map((note, index) => (
                <li key={editable ? index : note} {...field(editable, `menuNotes.${index}`, note)}>{translate(note)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </Container>
  );
}
