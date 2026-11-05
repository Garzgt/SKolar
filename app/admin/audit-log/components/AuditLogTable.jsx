import StatusBadge from "@/shared/components/StatusBadge";
import { ShieldIcon } from "@/shared/components/Icons";
import { AUDIT_ACTION_LABEL, ROLE_LABEL } from "@/shared/lib/constants";
import styles from "./AuditLogTable.module.css";

function actorName(profile) {
  // null means the account was permanently deleted (audit_logs.actor_id is
  // ON DELETE SET NULL specifically so the log entry itself survives that).
  if (!profile) return "Deleted admin";
  // No placeholder like "Unnamed admin" when a name just hasn't been set
  // yet - the role badge (SK Chairman / SK Kagawad) already says who it
  // was, so an empty name here would only ever read as noise.
  return [profile.first_name, profile.last_name].filter(Boolean).join(" ") || null;
}

function formatTimestamp(iso) {
  return new Date(iso).toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function targetSummary(entry) {
  return entry.target_table || null;
}

// details is freeform jsonb (see shared/services/auditLogService.js) - each
// action type stores a different flat shape (e.g. { email } for an invite,
// { primaryHex } for a theme change), so this just lists whatever keys are
// actually present rather than assuming one fixed structure.
function detailEntries(details) {
  if (!details || typeof details !== "object") return [];
  return Object.entries(details).filter(([, value]) => value !== null && value !== undefined && value !== "");
}

function humanizeKey(key) {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
}

export default function AuditLogTable({ entries, hasMore }) {
  if (entries.length === 0) {
    return (
      <div className={styles.emptyCard}>
        <div className={styles.emptyIcon} aria-hidden="true">
          <ShieldIcon />
        </div>
        <div>
          <h3 className={styles.emptyHeading}>No Actions Logged Yet</h3>
          <p className={styles.emptyText}>
            Admin actions - application decisions, document reviews, Kagawad account changes - will appear
            here as they happen.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.listCard}>
      <div className={styles.list}>
        {entries.map((entry, index) => {
          const details = detailEntries(entry.details);
          const name = actorName(entry.profiles);
          return (
            <div
              key={entry.id}
              className={styles.row}
              style={{ animationDelay: `${Math.min(index, 10) * 25}ms` }}
            >
              <div className={styles.rowTop}>
                <div className={styles.rowMain}>
                  <p className={styles.actionLine}>
                    {name && <span className={styles.actor}>{name}</span>}
                    {entry.profiles?.role && (
                      <StatusBadge tone="neutral">
                        {ROLE_LABEL[entry.profiles.role] ?? entry.profiles.role}
                      </StatusBadge>
                    )}
                    <span className={styles.action}>{AUDIT_ACTION_LABEL[entry.action] ?? entry.action}</span>
                  </p>
                  {targetSummary(entry) && <p className={styles.target}>{targetSummary(entry)}</p>}
                </div>
                <span className={styles.timestamp}>{formatTimestamp(entry.created_at)}</span>
              </div>

              {details.length > 0 && (
                <dl className={styles.details}>
                  {details.map(([key, value]) => (
                    <div key={key} className={styles.detailItem}>
                      <dt className={styles.detailKey}>{humanizeKey(key)}</dt>
                      <dd className={styles.detailValue}>{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          );
        })}
        {hasMore && <p className={styles.moreNote}>Showing the most recent entries.</p>}
      </div>
    </div>
  );
}
