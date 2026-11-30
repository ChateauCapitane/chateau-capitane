import Link from "next/link";
import type { ReactNode } from "react";

import { focusRing } from "@/components/ui/styles";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";

/** Small visual pieces for the staff pages: inline icons, status chips, area tiles and the publish steps. */

const paths = {
  back: "M15 18l-6-6 6-6",
  pencil: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z",
  globe: "M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z",
  undo: "M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  menu: "M5 3v8a2 2 0 002 2v8M9 3v8a2 2 0 01-2 2M7 3v6M17 21V3c-2 1-3 4-3 8h3",
  banquet: "M8 3h8l-1 7a3 3 0 01-6 0L8 3zM12 13v7M8 21h8",
  photo: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9.5h.01",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z",
  chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
  signout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  check: "M5 12l5 5 9-10",
  alert: "M12 3l10 18H2L12 3zM12 10v5M12 18h.01",
  block: "M12 21a9 9 0 100-18 9 9 0 000 18zM5.6 5.6l12.8 12.8",
  history: "M3 12a9 9 0 103-6.7M3 4v4h4M12 7v5l3 2",
  arrow: "M9 6l6 6-6 6",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="square"
      strokeLinejoin="miter" aria-hidden="true" focusable="false" className={`shrink-0 ${className}`}>
      <path d={paths[name]} />
    </svg>
  );
}

const chipTones = {
  live: "border-gold bg-gold text-ink-950",
  draft: "border-gold/60 text-gold-bright",
  muted: "border-ivory/30 text-ivory-muted",
} as const;

/** A short status word in a box: live (solid gold), draft (gold outline) or muted. */
export function Chip({ tone, icon, children }: { tone: keyof typeof chipTones; icon?: IconName; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-xs font-semibold uppercase tracking-caps ${chipTones[tone]}`}>
      {icon ? <Icon name={icon} className="size-3.5" /> : null}
      {children}
    </span>
  );
}

/** A linked tile for one area: icon, short title, a one-line hint and optional chips. */
export function Tile({ href, icon, title, hint, children }: { href: string; icon: IconName; title: string; hint?: string; children?: ReactNode }) {
  return (
    <Link href={href} className={`group flex min-h-24 items-start gap-4 bg-ink-800 p-5 text-ivory transition-colors hover:bg-ink-700 ${focusRing}`}>
      <span className="grid size-10 place-items-center border border-gold/40 text-gold"><Icon name={icon} /></span>
      <span className="grid min-w-0 grow gap-1">
        <span className="font-serif text-xl leading-tight group-hover:text-gold-bright">{title}</span>
        {hint ? <span className="text-sm text-ivory-muted">{hint}</span> : null}
        {children ? <span className="mt-1 flex flex-wrap gap-2">{children}</span> : null}
      </span>
      <Icon name="arrow" className="mt-2.5 size-4 text-ivory-muted group-hover:text-gold-bright" />
    </Link>
  );
}

/** Progress through Edit draft, Preview, Publish: numbered markers on a line, not buttons. 3 means all done. */
export async function Steps({ current }: { current: 0 | 1 | 2 | 3 }) {
  const t = getDictionary(await getLocale()).admin.steps;
  const steps = [t.edit, t.preview, t.publish];
  return (
    <ol aria-label={t.label} className="flex flex-wrap items-center gap-x-3 gap-y-3 text-sm">
      {steps.map((step, index) => {
        const done = index < current;
        const here = index === current;
        return (
          <li key={step} className="flex items-center gap-3" aria-current={here ? "step" : undefined}>
            {index > 0 ? <span aria-hidden="true" className={`h-px w-8 ${done || here ? "bg-gold" : "bg-ivory/25"}`} /> : null}
            <span aria-hidden="true" className={`grid size-6 place-items-center text-xs font-semibold ${done ? "bg-gold text-ink-950"
              : here ? "outline-2 -outline-offset-2 outline-gold text-gold-bright" : "outline-1 -outline-offset-1 outline-ivory/30 text-ivory-muted"}`}>
              {done ? <Icon name="check" className="size-3.5" /> : index + 1}
            </span>
            <span className={here ? "text-gold-bright" : done ? "text-ivory" : "text-ivory-muted"}>
              {step}{done ? <span className="sr-only"> {t.done}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** A plain back link with an arrow. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`inline-flex min-h-11 items-center gap-1.5 text-sm text-ivory-muted hover:text-gold-bright ${focusRing}`}>
      <Icon name="back" className="size-4" />{children}
    </Link>
  );
}

/** A notice line after an action: a tick when it worked, a warning sign when not. Keeps its status region when empty. */
export function Notice({ message, ok = true, className = "" }: { message?: string; ok?: boolean; className?: string }) {
  return (
    <p role="status" className={`flex min-h-6 items-center gap-2 text-sm text-gold-bright ${className}`}>
      {message ? <><Icon name={ok ? "check" : "alert"} className="size-4" />{message}</> : null}
    </p>
  );
}
