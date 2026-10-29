-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.profiles (
  id uuid NOT NULL,
  role text NOT NULL DEFAULT 'applicant'::text CHECK (role = ANY (ARRAY['applicant'::text, 'super_admin'::text])),
  birthdate date,
  sex text,
  address text,
  contact_no text,
  photo_path text,
  guardian_name text,
  guardian_contact text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  first_name text,
  middle_name text,
  last_name text,
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);
CREATE TABLE public.application_periods (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  school_year text NOT NULL,
  semester text NOT NULL,
  type text NOT NULL CHECK (type = ANY (ARRAY['new'::text, 'renewal'::text])),
  open_date date NOT NULL,
  close_date date NOT NULL,
  slots integer NOT NULL CHECK (slots > 0),
  stipend_amount numeric NOT NULL CHECK (stipend_amount >= 0::numeric),
  budget numeric NOT NULL CHECK (budget >= 0::numeric),
  require_gwa boolean NOT NULL DEFAULT false,
  min_gwa numeric,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT application_periods_pkey PRIMARY KEY (id)
);
CREATE TABLE public.applications (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  period_id uuid NOT NULL,
  school text,
  course text,
  year_level text,
  gwa numeric,
  ewallet_type text CHECK (ewallet_type = ANY (ARRAY['gcash'::text, 'maya'::text])),
  ewallet_name text,
  ewallet_number text,
  status text NOT NULL DEFAULT 'draft'::text CHECK (status = ANY (ARRAY['draft'::text, 'pending_review'::text, 'needs_reupload'::text, 'for_interview'::text, 'approved'::text, 'rejected'::text])),
  submitted_at timestamp with time zone,
  interview_at timestamp with time zone,
  remarks text,
  decided_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT applications_pkey PRIMARY KEY (id),
  CONSTRAINT applications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id),
  CONSTRAINT applications_period_id_fkey FOREIGN KEY (period_id) REFERENCES public.application_periods(id)
);
CREATE TABLE public.documents (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL,
  doc_type text NOT NULL CHECK (doc_type = ANY (ARRAY['valid_id'::text, 'voter_cert'::text, 'coe_cor'::text, 'indigency'::text, 'ewallet_qr'::text, 'photo'::text, 'report_card'::text, 'birth_cert'::text, 'guardian_consent'::text, 'guardian_id'::text])),
  file_path text NOT NULL,
  status text NOT NULL DEFAULT 'uploaded'::text CHECK (status = ANY (ARRAY['uploaded'::text, 'verified'::text, 'needs_reupload'::text])),
  admin_note text,
  uploaded_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT documents_pkey PRIMARY KEY (id),
  CONSTRAINT documents_application_id_fkey FOREIGN KEY (application_id) REFERENCES public.applications(id)
);
CREATE TABLE public.disbursements (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL,
  amount numeric NOT NULL CHECK (amount >= 0::numeric),
  xendit_reference text,
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'success'::text, 'failed'::text])),
  failure_reason text,
  released_at timestamp with time zone,
  released_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT disbursements_pkey PRIMARY KEY (id),
  CONSTRAINT disbursements_application_id_fkey FOREIGN KEY (application_id) REFERENCES public.applications(id),
  CONSTRAINT disbursements_released_by_fkey FOREIGN KEY (released_by) REFERENCES public.profiles(id)
);
CREATE TABLE public.announcements (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL,
  published boolean NOT NULL DEFAULT false,
  published_at timestamp with time zone,
  created_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT announcements_pkey PRIMARY KEY (id),
  CONSTRAINT announcements_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id)
);
CREATE TABLE public.notifications (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT notifications_pkey PRIMARY KEY (id),
  CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.audit_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  actor_id uuid,
  action text NOT NULL,
  target_table text,
  target_id uuid,
  details jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT audit_logs_pkey PRIMARY KEY (id),
  CONSTRAINT audit_logs_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.email_verification_codes (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text NOT NULL,
  code text NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  purpose text NOT NULL DEFAULT 'signup'::text CHECK (purpose = ANY (ARRAY['signup'::text, 'reset'::text])),
  CONSTRAINT email_verification_codes_pkey PRIMARY KEY (id),
  CONSTRAINT email_verification_codes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);