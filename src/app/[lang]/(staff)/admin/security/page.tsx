import { notFound } from "next/navigation";
import { changeStatus, lift, takeAction } from "@/app/[lang]/(staff)/admin/security/actions";
import { BackLink, Chip, Icon, Notice } from "@/components/admin/admin-ui";
import { PageHeader } from "@/components/ui/page-header";
import { smallButtonClasses } from "@/components/ui/styles";
import { requireStaff } from "@/lib/server/auth/session";
import { getPersistenceConfiguration } from "@/lib/server/inquiries/persistence";
import { formatTime } from "@/lib/server/format-time";
import { readIncidentsAsOwner, STATUSES, type IncidentRecord } from "@/lib/server/security/incidents";
import { actionsDisabled } from "@/lib/server/security/record";
import { RULES, type RuleName } from "@/lib/server/security/rules";

const field = "min-h-11 border border-ivory/30 bg-transparent px-3 text-sm text-ivory";
const termClasses = "text-xs font-semibold uppercase tracking-caps text-ivory-muted";

const notices: Record<string, string> = {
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
};
const okNotices = new Set(["created", "lifted", "updated"]);

const label = (value: string) => value.replaceAll("_", " ");
const active = (a: IncidentRecord["actions"][number]) => a.outcome === "active";

function Incident({ incident }: { incident: IncidentRecord }) {
  const rule = RULES[incident.rule as RuleName];
  const live = incident.status === "open" || incident.status === "investigating" || incident.status === "contained";
  const blockable = live && (rule.actions as readonly string[]).includes("block_subject") && incident.subject !== "-";
  return (
    <li className={`grid gap-4 bg-ink-800 p-5 sm:p-6 ${live ? "border-l-2 border-gold" : ""}`}>
      <div className="grid gap-2">
        <h3 className="flex items-center gap-2 font-serif text-2xl text-ivory">
          <Icon name={live ? "alert" : "check"} className="size-5 text-gold" />{incident.id}{incident.test ? " (test)" : ""}
        </h3>
        <p className="flex flex-wrap gap-2">
          <Chip tone={live ? "live" : "muted"}>{label(incident.status)}</Chip>
          <Chip tone="draft">{incident.severity} severity</Chip>
          <Chip tone="muted">{label(incident.rule)}</Chip>
          <Chip tone="muted">{incident.environment}</Chip>
        </p>
      </div>
      <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
        <dt className={termClasses}>First and last seen</dt>
        <dd className="text-ivory">{formatTime(incident.first_seen)} to {formatTime(incident.last_seen)}</dd>
        <dt className={termClasses}>Counts</dt>
        <dd className="text-ivory">{Object.entries(incident.evidence.counts).map(([code, n]) => `${label(code)}: ${n}`).join(", ") || "none"}
          {" "}(last {incident.evidence.window_minutes} minutes at its peak)</dd>
        <dt className={termClasses}>Network</dt>
        <dd className="text-ivory">{incident.subject === "-" ? "Not tied to one network" : `Network ${incident.subject.slice(0, 8)}`}</dd>
        <dt className={termClasses}>What it may be</dt>
        <dd className="text-ivory">{incident.technique}. {incident.uncertainty}</dd>
        <dt className={termClasses}>What to check</dt>
        <dd className="text-ivory">{incident.investigation.join("; ")}</dd>
      </dl>

      {incident.actions.length ? (
        <ul className="grid gap-2 text-sm">
          {incident.actions.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 text-ivory">
              <Icon name="block" className="size-4 text-gold" />
              <span>{label(a.kind)} until {formatTime(a.expires_at)} ({a.outcome})</span>
              {active(a) ? (
                <form action={lift}>
                  <input type="hidden" name="action" value={a.id} />
                  <button type="submit" className={smallButtonClasses} aria-label={`Lift ${label(a.kind)} on ${incident.id}`}>
                    <Icon name="undo" className="size-4" />Lift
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
            <label className="grid gap-1 text-xs text-ivory-muted">Hours (1 to 24)
              <input type="number" name="hours" min={1} max={24} defaultValue={1} className={`${field} w-24`} />
            </label>
            <button type="submit" className={smallButtonClasses}><Icon name="block" className="size-4" />Block this network</button>
          </form>
        ) : null}
        <form action={changeStatus} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="incident" value={incident.id} />
          <label className="grid gap-1 text-xs text-ivory-muted">Status
            <select name="status" defaultValue={incident.status} className={field}>
              {STATUSES.map((status) => <option key={status} value={status} className="bg-black">{label(status)}</option>)}
            </select>
          </label>
          <button type="submit" className={smallButtonClasses}><Icon name="check" className="size-4" />Save status</button>
        </form>
      </div>
    </li>
  );
}

export default async function SecurityPage({ searchParams }: PageProps<"/[lang]/admin/security">) {
  const staff = await requireStaff("/admin/security");
  // Only the owner acts on incidents; everyone else sees a normal "not found".
  if (staff.role !== "owner") notFound();
  const { notice } = await searchParams;
  const configuration = getPersistenceConfiguration();
  const incidents = configuration ? await readIncidentsAsOwner(configuration, staff, 50) : undefined;
  const message = typeof notice === "string" && Object.hasOwn(notices, notice) ? notices[notice] : undefined;
  return (
    <>
      <PageHeader eyebrow="Staff" title="Security" />
      <div className="mt-6"><BackLink href="/admin">Dashboard</BackLink></div>
      <p className="mt-4 max-w-2xl text-sm text-ivory-muted">Signs of attacks on the website. A block on one network ends by itself.</p>
      <Notice message={message} ok={typeof notice === "string" && okNotices.has(notice)} className="mt-4" />
      {actionsDisabled() ? (
        <p role="alert" className="mt-2 flex max-w-3xl items-start gap-2 border border-gold p-4 text-sm text-ivory">
          <Icon name="alert" className="size-5 text-gold" />
          The emergency stop is on: no block applies right now, and new ones are refused.
        </p>
      ) : null}
      <section aria-labelledby="incidents" className="mt-8 max-w-4xl">
        <h2 id="incidents" className="flex items-center gap-3 font-serif text-3xl text-ivory">
          <Icon name="shield" className="size-6 text-gold" />Incidents
        </h2>
        {!incidents ? (
          <p role="alert" className="mt-4 flex items-center gap-2 text-ivory-muted">
            <Icon name="alert" className="size-5 text-gold" />Incidents are unavailable right now. Please try again shortly.
          </p>
        ) : incidents.length === 0 ? (
          <p className="mt-4 flex items-center gap-2 text-ivory-muted"><Icon name="check" className="size-5 text-gold" />No incidents recorded.</p>
        ) : (
          <ol className="mt-6 grid gap-3">
            {incidents.map((incident) => <Incident key={incident.id} incident={incident} />)}
          </ol>
        )}
      </section>
    </>
  );
}
