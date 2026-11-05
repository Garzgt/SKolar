-- ============================================================================
-- SKolar — let a Kagawad account be permanently deleted without losing their
-- past audit trail
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- ============================================================================

-- audit_logs.actor_id had no ON DELETE rule (defaults to NO ACTION), so
-- deleting a profiles row that any audit_logs entry points to would fail
-- with a foreign-key violation - meaning a Kagawad who had already reviewed
-- even one application could never be deleted, only deactivated. Switched to
-- ON DELETE SET NULL: the log entry itself is never touched or removed
-- (still "tamper-proof," per 0001_init.sql's own description of this
-- table), it just loses its actor reference. The Audit Log page shows
-- "Deleted admin" for any entry whose actor_id is now null.
alter table audit_logs drop constraint if exists audit_logs_actor_id_fkey;
alter table audit_logs add constraint audit_logs_actor_id_fkey
  foreign key (actor_id) references profiles (id) on delete set null;
