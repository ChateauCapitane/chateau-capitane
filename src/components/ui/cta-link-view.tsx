import Link from "next/link";
import type { ReactNode } from "react";

import { localePath, type Locale } from "@/lib/i18n/locales";
import { ctaClassName, type CtaVariant } from "@/components/ui/cta-class";

export type CtaLinkProps = {
  href: string;
  children: ReactNode;
  variant?: CtaVariant;
  className?: string;
};

/** CtaLink for a given language; also renders in client components (the staff page editor). */
export function CtaLinkView({
  href,
  children,
  variant = "primary",
  className = "",
  locale,
}: CtaLinkProps & { locale: Locale }) {
  const classes = `${ctaClassName(variant)} ${className}`;

  if (href.startsWith("/")) {
    return (
      <Link href={localePath(locale, href)} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} className={classes}>
      {children}
    </a>
  );
}
