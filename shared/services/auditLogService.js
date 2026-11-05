import "server-only";
import { createAdminClient } from "@/shared/lib/supabase/admin";

// audit_logs has no INSERT policy for "authenticated" at all (see
// 0001_init.sql) - entries can only ever be written by the service-role
// client, by design. A logging failure must never block the actual admin
// action it's recording, so this swallows+logs the same way notifyUser()
// already does for notification inserts.
export async function logAuditEvent({ actorId, action, targetTable, targetId, details }) {
  if (!actorId || !action) return;

  const admin = createAdminClient();
  const { error } = await admin.from("audit_logs").insert({
    actor_id: actorId,
    action,
    target_table: targetTable ?? null,
    target_id: targetId ?? null,
    details: details ?? null,
  });

  if (error) {
    console.error("[auditLogService] Failed to record audit event:", error);
  }
}
