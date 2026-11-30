import { notFound } from "next/navigation";
import { changeStatus, lift, takeAction } from "@/app/[lang]/(staff)/admin/security/actions";
import { BackLink, Chip, Icon, Notice } from "@/components/admin/admin-ui";
import type { Dictionary } from "@/lib/i18n/en";
import { PageHeader } from "@/components/ui/page-header";
import { smallButtonClasses } from "@/components/ui/styles";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/get-locale";
import { localePath, type Locale } from "@/lib/i18n/locales";
import { requireStaff } from "@/lib/server/auth/session";
import { getPersistenceConfiguration } from "@/lib/server/inquiries/persistence";
import { formatTime } from "@/lib/server/format-time";
import { readIncidentsAsOwner, STATUSES, type IncidentRecord } from "@/lib/server/security/incidents";
import { actionsDisabled } from "@/lib/server/security/record";
import { RULES, type RuleName } from "@/lib/server/security/rules";

const field = "min-h-11 border border-ivory/30 bg-transparent px-3 text-sm text-ivory";
const termClasses = "text-xs font-semibold uppercase tracking-caps text-ivory-muted";

const okNotices = new Set(["created", "lifted", "updated"]);

type Text = Dictionary["admin"]["security"];
const label = (value: string) => value.replaceAll("_", " ");
/** Status, severity, action and outcome words in the page language; anything else keeps its English wording. */
const word = (t: Text, value: string) => Object.hasOwn(t.words, value) ? t.words[value] : label(value);
const active = (a: IncidentRecord["actions"][number]) => a.outcome === "active";

function Incident({ incident, t, locale }: { incident: IncidentRecord; t: Text; locale: Locale }) {
  const rule = RULES[incident.rule as RuleName];
  const live = incident.status === "open" || incident.status === "investigating" || incident.status === "contained";
  const blockable = live && (rule.actions as readonly string[]).includes("block_subject") && incident.subject !== "-";
  return (
    <li className={`grid gap-4 bg-ink-800 p-5 sm:p-6 ${live ? "border-l-2 border-gold" : ""}`}>
      <div className="grid gap-2">
        <h3 className="flex items-center gap-2 font-serif text-2xl text-ivory">
          <Icon name={live ? "alert" : "check"} className="size-5 text-gold" />{incident.id}{incident.test ? ` ${t.test}` : ""}
        </h3>
        <p className="flex flex-wrap gap-2">
          <Chip tone={live ? "live" : "muted"}>{word(t, incident.status)}</Chip>
          <Chip tone="draft">{t.severity(word(t, incident.severity))}</Chip>
          <Chip tone="muted">{label(incident.rule)}</Chip>
          <Chip tone="muted">{incident.environment}</Chip>
        </p>
      </div>
      <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
        <dt className={termClasses}>{t.firstLast}</dt>
        <dd className="text-ivory">{formatTime(incident.first_seen, locale)} {t.to} {formatTime(incident.last_seen, locale)}</dd>
        <dt className={termClasses}>{t.counts}</dt>
        <dd className="text-ivory">{Object.entries(incident.evidence.counts).map(([code, n]) => `${label(code)}: ${n}`).join(", ") || t.countsNone}
          {" "}{t.peak(incident.evidence.window_minutes)}</dd>
        <dt className={termClasses}>{t.network}</dt>
        <dd className="text-ivory">{incident.subject === "-" ? t.notTied : t.networkId(incident.subject.slice(0, 8))}</dd>
        <dt className={termClasses}>{t.mayBe}</dt>
        <dd className="text-ivory">{incident.technique}. {incident.uncertainty}</dd>
        <dt className={termClasses}>{t.check}</dt>
        <dd className="text-ivory">{incident.investigation.join("; ")}</dd>
      </dl>

      {incident.actions.length ? (
        <ul className="grid gap-2 text-sm">
          {incident.actions.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 text-ivory">
              <Icon name="block" className="size-4 text-gold" />
              <span>{t.until(word(t, a.kind), formatTime(a.expires_at, locale), word(t, a.outcome))}</span>
              {active(a) ? (
                <form action={lift}>
                  <input type="hidden" name="action" value={a.id} />
                  <button type="submit" className={smallButtonClasses} aria-label={t.liftLabel(word(t, a.kind), incident.id)}>
                    <Icon name="undo" className="size-4" />{t.lift}
                  </button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-wrap items-end gap-4 border-t border-ivory/15 pt-4">
        {blockable ? (
          <form action={takeAction} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="kind" value="block_subject" />
            <input type="hidden" name="incident" value={incident.id} />
            <input type="hidden" name="subject" value={incident.subject} />
            <label className="grid gap-1 text-xs text-ivory-muted">{t.hours}
              <input type="number" name="hours" min={1} max={24} defaultValue={1} className={`${field} w-24`} />
            </label>
            <button type="submit" className={smallButtonClasses}><Icon name="block" className="size-4" />{t.block}</button>
          </form>
        ) : null}
        <form action={changeStatus} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="incident" value={incident.id} />
          <label className="grid gap-1 text-xs text-ivory-muted">{t.status}
            <select name="status" defaultValue={incident.status} className={field}>
              {STATUSES.map((status) => <option key={status} value={status} className="bg-black">{word(t, status)}</option>)}
            </select>
          </label>
          <button type="submit" className={smallButtonClasses}><Icon name="check" className="size-4" />{t.saveStatus}</button>
        </form>
      </div>
    </li>
  );
}

export default async function SecurityPage({ searchParams }: PageProps<"/[lang]/admin/security">) {
  const locale = await getLocale();
  const t = getDictionary(locale).admin.security;
  const staff = await requireStaff(localePath(locale, "/admin/security"));
  // Only the owner acts on incidents; everyone else sees a normal "not found".
  if (staff.role !== "owner") notFound();
  const { notice } = await searchParams;
  const configuration = getPersistenceConfiguration();
  const incidents = configuration ? await readIncidentsAsOwner(configuration, staff, 50) : undefined;
  const message = typeof notice === "string" && Object.hasOwn(t.notices, notice) ? t.notices[notice] : undefined;
  return (
    <>
      <PageHeader eyebrow={getDictionary(locale).admin.title} title={t.title} />
      <div className="mt-6"><BackLink href={localePath(locale, "/admin")}>{t.back}</BackLink></div>
      <p className="mt-4 max-w-2xl text-sm text-ivory-muted">{t.intro}</p>
      <Notice message={message} ok={typeof notice === "string" && okNotices.has(notice)} className="mt-4" />
      {actionsDisabled() ? (
        <p role="alert" className="mt-2 flex max-w-3xl items-start gap-2 border border-gold p-4 text-sm text-ivory">
          <Icon name="alert" className="size-5 text-gold" />
          {t.emergency}
        </p>
      ) : null}
      <section aria-labelledby="incidents" className="mt-8 max-w-4xl">
        <h2 id="incidents" className="flex items-center gap-3 font-serif text-3xl text-ivory">
          <Icon name="shield" className="size-6 text-gold" />{t.incidents}
        </h2>
        {!incidents ? (
          <p role="alert" className="mt-4 flex items-center gap-2 text-ivory-muted">
            <Icon name="alert" className="size-5 text-gold" />{t.unavailable}
          </p>
        ) : incidents.length === 0 ? (
          <p className="mt-4 flex items-center gap-2 text-ivory-muted"><Icon name="check" className="size-5 text-gold" />{t.none}</p>
        ) : (
          <ol className="mt-6 grid gap-3">
            {incidents.map((incident) => <Incident key={incident.id} incident={incident} t={t} locale={locale} />)}
          </ol>
        )}
      </section>
    </>
  );
}
