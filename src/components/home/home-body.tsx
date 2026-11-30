import { copy, type PageCopy } from "@/components/admin/page-editor/fields";
import { ContactInfo } from "@/components/contact/contact-info";
import { Hero } from "@/components/home/hero";
import { LunchSpecial } from "@/components/home/lunch-special";
import { PrivateEventsTeaser } from "@/components/home/private-events-teaser";
import { SignatureDishes } from "@/components/home/signature-dishes";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/ui/section-heading";
import type { SiteContent } from "@/lib/server/content/document";

/** The home page for one language; also rendered by the staff page editor. */
export function HomeBody(props: PageCopy & { content: SiteContent }) {
  const { t: dictionary, editable, content } = props;
  const t = dictionary.home.visit;
  return (
    <>
      <Hero {...props} />
      <LunchSpecial {...props} />
      <SignatureDishes {...props} />
      <PrivateEventsTeaser {...props} tiers={content.packages} />

      <section>
        <Container className="grid gap-12 py-20 md:grid-cols-12 md:py-24">
          <SectionHeading
            eyebrow={copy(editable, "home.visit.eyebrow", t.eyebrow)}
            intro={copy(editable, "home.visit.intro", t.intro)}
            className="md:col-span-5"
          >
            {copy(editable, "home.visit.title", t.title)}
          </SectionHeading>
          <ContactInfo {...props} hours={content.hours} className="md:col-span-6 md:col-start-7" />
        </Container>
      </section>
    </>
  );
}
