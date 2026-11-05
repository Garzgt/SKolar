-- ============================================================================
-- SKolar — system-wide settings (Chairman-customizable theme color)
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- Safe to re-run (uses IF NOT EXISTS / DROP ... IF EXISTS / ON CONFLICT).
-- ============================================================================

-- Singleton row (id is pinned to 1 by the check constraint - there is never
-- a second row). theme_colors holds every derived shade so the app never
-- needs to recompute HSL math on every request, just read what's stored.
create table if not exists system_settings (
  id smallint primary key default 1 check (id = 1),
  theme_colors jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references profiles (id)
);

alter table system_settings enable row level security;

-- Must be readable logged-out: the public landing page needs to render
-- on-brand for a visitor who has never signed in.
drop policy if exists "system_settings_public_read" on system_settings;
create policy "system_settings_public_read"
  on system_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "system_settings_admin_insert" on system_settings;
create policy "system_settings_admin_insert"
  on system_settings for insert
  to authenticated
  with check (is_super_admin());

drop policy if exists "system_settings_admin_update" on system_settings;
create policy "system_settings_admin_update"
  on system_settings for update
  to authenticated
  using (is_super_admin())
  with check (is_super_admin());

-- Seed with today's literal hardcoded defaults (see app/globals.css) so
-- day-one behavior is pixel-identical to what ships right now.
insert into system_settings (id, theme_colors)
values (
  1,
  '{
    "light": { "primary": "#1e3a8a", "primaryDark": "#15296b", "primaryLight": "#dbeafe" },
    "dark":  { "primary": "#4c7dff", "primaryDark": "#15296b", "primaryLight": "rgba(76, 125, 255, 0.16)" }
  }'::jsonb
)
on conflict (id) do nothing;
