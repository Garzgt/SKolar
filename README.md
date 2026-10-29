# SKolar

A web-based scholarship application, screening, and stipend disbursement system for the Sangguniang Kabataan (SK) of Barangay Sta. Lucia, Masantol, Pampanga.

Built as a PSU capstone project.

## Stack

- [Next.js](https://nextjs.org) (App Router, JavaScript, CSS Modules)
- [Supabase](https://supabase.com) — Postgres, Auth, Storage, Realtime
- [Xendit](https://xendit.co) — Payouts v3 (GCash/Maya stipend disbursement)
- [Brevo](https://brevo.com) — transactional email (verification codes, password resets, disbursement notices)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in real values - see below
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

See `.env.example` for the full list with notes on where to find each value. In short:

| Variable | Source |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (server-only, never expose to the browser) |
| `XENDIT_SECRET_KEY` | Xendit → Settings → API Keys |
| `XENDIT_WEBHOOK_TOKEN` | Set by you — must match the verification token configured on the webhook in the Xendit Dashboard |
| `BREVO_API_KEY` / `BREVO_SENDER_NAME` / `BREVO_SENDER_EMAIL` | Brevo → SMTP & API → API Keys |

## Database

SQL migrations live in `supabase/migrations/`, numbered in run order. Paste each one into Supabase's SQL Editor (Project → SQL Editor → New query → Run) — every file is written to be safe to re-run. `supabase/schema/SKolar.sql` is a plain reference dump of the live schema, not something to execute.

## Roles

- **Public visitor** — no account needed; sees the landing page, requirements, and announcements.
- **Applicant / Scholar** — registers, applies, uploads documents, tracks status, receives stipend payouts.
- **Super Admin** (SK Chairman) — manages periods, reviews applications, releases stipends, posts announcements. Promote a user to this role with:
  ```sql
  update profiles set role = 'super_admin'
  where id = (select id from auth.users where email = 'your-email@example.com');
  ```

## Deploying

This project is linked to a Vercel project (`skolar`). Set the environment variables above in the Vercel project settings, then deploy from the `main` branch. The Xendit webhook (`/api/webhooks/xendit`) needs a publicly reachable URL, so it can only be registered in the Xendit Dashboard once deployed — until then, Admin Disbursements self-heals via polling on page load.
