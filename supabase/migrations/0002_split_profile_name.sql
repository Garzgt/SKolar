-- ============================================================================
-- SKolar — split profiles.full_name into first/middle/last name
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- ============================================================================

alter table profiles drop column if exists full_name;
alter table profiles add column if not exists first_name text;
alter table profiles add column if not exists middle_name text;
alter table profiles add column if not exists last_name text;

-- Re-create the signup trigger to read the three separate name fields
-- instead of a single full_name.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, first_name, middle_name, last_name)
  values (
    new.id,
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'middle_name',
    new.raw_user_meta_data ->> 'last_name'
  );
  return new;
end;
$$;

-- Re-grant self-edit access on profiles with the new column names
-- (same column-lock as before: role is still excluded on purpose).
revoke update on profiles from authenticated;
grant update (
  first_name, middle_name, last_name, birthdate, sex, address, contact_no, photo_path,
  guardian_name, guardian_contact
) on profiles to authenticated;
