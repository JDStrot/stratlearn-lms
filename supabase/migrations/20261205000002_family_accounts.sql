-- Family accounts for SAT and ACT prep (2026-12-05).
-- A parent buys a path for their student on learn.stratlearn.co/family/buy.
-- After payment (Stripe) the app makes a private Family team for the parent,
-- adds the student as a learner, and gives them the SAT path, the ACT path or
-- both for one year. The parent sees progress at /family.
-- Add-only: new columns and tables, nothing dropped or renamed. Safe to run
-- more than once. The app keeps working before this runs (checkout just
-- answers "not ready yet").

-- Business client (the default) or a family that bought test prep.
-- Family teams get the under-18 rules: no public share cards, no Ask a
-- trainer, no reminder or marketing emails to students.
alter table public.organizations
  add column if not exists account_type text not null default 'business';
alter table public.organizations drop constraint if exists organizations_account_type_check;
alter table public.organizations
  add constraint organizations_account_type_check check (account_type in ('business', 'family'));

-- Students: birth year only (no birthday), to keep under-13s out (COPPA).
alter table public.learners
  add column if not exists birth_year int check (birth_year is null or birth_year between 1900 and 2100),
  add column if not exists is_minor boolean not null default false;

-- Paid access that ends: a test prep path lasts one year from purchase.
-- Null = never ends (every business assignment).
alter table public.assignments
  add column if not exists expires_at timestamptz;

-- The parent or guardian who owns a Family team (signs in at /family with an
-- emailed link; they are not managers and never see the manager console).
create table if not exists public.family_accounts (
  org_id         uuid primary key references public.organizations(id) on delete cascade,
  parent_user_id uuid references auth.users(id) on delete set null,
  parent_email   text not null,
  parent_name    text,
  created_at     timestamptz not null default now()
);
create unique index if not exists family_accounts_email_idx on public.family_accounts (lower(parent_email));
create index if not exists family_accounts_user_idx on public.family_accounts (parent_user_id);

-- One checkout. Holds the parent's consent record (who, when, which policy
-- version) for as long as the order is kept. When a parent deletes a student,
-- the student's details here are wiped and only the payment facts stay.
create table if not exists public.family_orders (
  id                     uuid primary key default gen_random_uuid(),
  created_at             timestamptz not null default now(),
  -- pending (sent to Stripe), fulfilling, fulfilled, refunded, canceled
  status                 text not null default 'pending'
    check (status in ('pending', 'fulfilling', 'fulfilled', 'refunded', 'canceled')),
  -- sat, act or both
  product                text not null check (product in ('sat', 'act', 'both')),
  amount_cents           int not null check (amount_cents >= 0),
  currency               text not null default 'usd',
  parent_email           text not null,
  parent_name            text,
  student_first          text,
  student_last           text,
  student_email          text,
  student_birth_year     int,
  -- Parental consent (checkbox on the order form).
  consent_at             timestamptz not null default now(),
  consent_policy_version text not null,
  consent_ip             text,
  -- Filled in by fulfilment (or set up front when a parent renews or adds a path).
  org_id                 uuid references public.organizations(id) on delete set null,
  learner_id             uuid references public.learners(id) on delete set null,
  stripe_session_id      text unique,
  stripe_payment_intent  text,
  paid_at                timestamptz,
  fulfilled_at           timestamptz,
  refunded_at            timestamptz
);
create index if not exists family_orders_org_idx on public.family_orders (org_id, created_at desc);
create index if not exists family_orders_learner_idx on public.family_orders (learner_id);
create index if not exists family_orders_pi_idx on public.family_orders (stripe_payment_intent);

-- Server only (service role). Row level security on, no policies.
alter table public.family_accounts enable row level security;
alter table public.family_orders enable row level security;
