import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/ui/page-header";
import { site } from "@/lib/data/site";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDictionary(locale).meta;
  return pageMetadata({ locale, title: t.privacyTitle, description: t.privacyDescription, path: "/privacy" });
}

/** The notice text marks bold with **x** and code with `x`; nothing else is interpreted. */
function rich(text: string): ReactNode[] {
  return text.split(/(\*\*.+?\*\*|`.+?`)/g).map((part, index) => {
    if (part.startsWith("**")) return <strong key={index} className="font-semibold text-ivory">{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) return <code key={index} className="text-ivory">{part.slice(1, -1)}</code>;
    return part;
  });
}

export default async function PrivacyPage() {
  const t = getDictionary(await getLocale()).privacy;
  const sections = t.sections({ address: site.address.full, email: site.email, phone: site.phone.display, name: site.name });
  return (
    <Container className="pb-20 pt-14 md:pb-28 md:pt-20">
      <PageHeader title={t.title} />
      <div className="mt-8 max-w-3xl text-lg leading-8 text-ivory-muted">
        <p>
          <strong className="font-semibold text-ivory">{t.effectiveLabel}</strong> {t.effective}
        </p>
        {sections.map((section, index) => (
          <section key={index} className="mt-10">
            {section.h ? (
              <h2 className="font-serif text-2xl leading-tight tracking-tight text-ivory sm:text-3xl">{section.h}</h2>
            ) : null}
            <div className={`${section.h ? "mt-4 " : ""}space-y-4`}>
              {section.p.map((paragraph) => (
                <p key={paragraph}>{rich(paragraph)}</p>
              ))}
              {section.ul ? (
                <ul className="list-disc space-y-4 pl-6">
                  {section.ul.map((item) => (
                    <li key={item}>{rich(item)}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </section>
        ))}
      </div>
    </Container>
  );
}
