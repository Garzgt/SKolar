-- ============================================================================
-- SKolar — enforce file size/type limits on storage buckets at the DB level
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- Safe to re-run.
-- ============================================================================

-- documentService.js already rejects anything over 5MB or outside
-- JPEG/PNG/WEBP/PDF before upload, but that was only enforced in that one
-- code path - the bucket itself had no backstop if it was ever bypassed.
update storage.buckets
set
  file_size_limit = 5 * 1024 * 1024,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
where id = 'documents';

-- public-assets holds the SK logo, landing page images, and the blank
-- guardian consent form - a slightly larger cap and SVG support for the
-- logo, write access is already Super Admin-only via RLS.
update storage.buckets
set
  file_size_limit = 10 * 1024 * 1024,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf']
where id = 'public-assets';
