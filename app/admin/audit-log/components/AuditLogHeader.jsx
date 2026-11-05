import Link from "next/link";
import { ShieldIcon, CalendarIcon, ClipboardCheckIcon } from "@/shared/components/Icons";
import styles from "./AuditLogHeader.module.css";

function actorName(actor) {
  return [actor.first_name, actor.last_name].filter(Boolean).join(" ") || "Unnamed";
}

export default function AuditLogHeader({ stats, actors, activeActor }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.titleRow}>
        <div>
          <h1 className={styles.heading}>Audit Log</h1>
          <p className={styles.subtext}>Every action taken by the Chairman and SK Kagawad admins.</p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIconWrap}>
            <CalendarIcon className={styles.statIcon} />
          </div>
          <p className={styles.statLabel}>Today</p>
          <p className={styles.statValue}>{stats.today}</p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrap}>
            <ClipboardCheckIcon className={styles.statIcon} />
          </div>
          <p className={styles.statLabel}>This Week</p>
          <p className={styles.statValue}>{stats.thisWeek}</p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrap}>
            <ShieldIcon className={styles.statIcon} />
          </div>
          <p className={styles.statLabel}>Total Logged</p>
          <p className={styles.statValue}>{stats.total}</p>
        </div>
      </div>

      <div className={styles.filters}>
        <Link
          href="/admin/audit-log"
          className={`${styles.filterChip} ${activeActor === "" ? styles.filterChipActive : ""}`}
        >
          All
        </Link>
        {actors.map((a) => (
          <Link
            key={a.id}
            href={`/admin/audit-log?actor=${a.id}`}
            className={`${styles.filterChip} ${activeActor === a.id ? styles.filterChipActive : ""}`}
          >
            {actorName(a)}
          </Link>
        ))}
      </div>
    </div>
  );
}
