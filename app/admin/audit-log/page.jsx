import AuditLogHeader from "./components/AuditLogHeader";
import AuditLogTable from "./components/AuditLogTable";
import { getAuditLogs, getAuditLogActors, getAuditLogStats } from "./services/auditLogListService";
import styles from "./page.module.css";

export const metadata = {
  title: "Audit Log — SKolar Admin",
};

// Reads the logged-in Chairman's session and live audit data, so this
// route can't be served from a static shell.
export const instant = false;

export default async function AuditLogPage({ searchParams }) {
  const { actor } = await searchParams;

  const [{ entries, hasMore }, actors, stats] = await Promise.all([
    getAuditLogs({ actorId: actor }),
    getAuditLogActors(),
    getAuditLogStats(),
  ]);

  return (
    <div className={styles.wrap}>
      <AuditLogHeader stats={stats} actors={actors} activeActor={actor ?? ""} />
      <AuditLogTable entries={entries} hasMore={hasMore} />
    </div>
  );
}
