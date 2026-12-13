-- Protected SCORM export for clients with their own HR system or LMS (2026-12-13).
--
-- A SCORM client downloads tiny SCORM 1.2 zip files. Each zip holds no course
-- content, only the client's license key and a course name. When a worker
-- opens it in the client's system, it loads the real course from
-- learn.stratlearn.co. The app checks the license is on, the worker limit is
-- not used up and (optionally) the request comes from the client's own site,
-- then plays the course and sends the finish and score back to their system.
--
-- Add-only: new tables, nothing dropped or renamed. Safe to run more than
-- once. Only the app's server (service role) reads or writes these tables.

create table if not exists public.scorm_clients (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  -- Goes inside every zip. A new key (owner portal) switches old zips off.
  license_key     text not null unique default encode(extensions.gen_random_bytes(16), 'hex'),
  -- active = courses play; off = every zip shows "ask your HR team".
  status          text not null default 'active' check (status in ('active', 'off')),
  -- Most different workers allowed per license year. Null = no limit.
  worker_cap      int check (worker_cap is null or worker_cap > 0),
  -- Sites the zips may run from, like "acme.bamboohr.com" or "talentlms.com"
  -- (subdomains count). Empty = any site.
  allowed_domains text[] not null default '{}',
  -- true = every public course; false = only the packs in scorm_client_packs.
  all_courses     boolean not null default false,
  -- Start of the current license year: workers are counted from here.
  period_start    date not null default current_date,
  -- Last day of the plan. Null = no end date. After it, zips stop playing.
  ends_on         date,
  notes           text,
  created_at      timestamptz not null default now(),
  last_launch_at  timestamptz
);

create table if not exists public.scorm_client_packs (
  client_id uuid not null references public.scorm_clients(id) on delete cascade,
  pack_id   uuid not null references public.packs(id) on delete cascade,
  primary key (client_id, pack_id)
);

-- One worker in the client's system (their own worker ID and name, as their
-- system sends it). Counted toward the worker limit once per license year.
create table if not exists public.scorm_learners (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.scorm_clients(id) on delete cascade,
  external_id text not null,
  name        text,
  first_seen  timestamptz not null default now(),
  last_seen   timestamptz not null default now(),
  unique (client_id, external_id)
);
create index if not exists scorm_learners_seen_idx on public.scorm_learners (client_id, last_seen);

-- One worker's progress in one course: saved place in the course (so they
-- can pick up where they left off on any device), launches, finish and score.
create table if not exists public.scorm_progress (
  learner_id     uuid not null references public.scorm_learners(id) on delete cascade,
  course_id      uuid not null references public.courses(id) on delete cascade,
  client_id      uuid not null references public.scorm_clients(id) on delete cascade,
  state          jsonb not null default '{}'::jsonb,
  launches       int not null default 0,
  first_launch_at timestamptz not null default now(),
  last_launch_at timestamptz not null default now(),
  completed_at   timestamptz,
  score          int check (score is null or score between 0 and 100),
  language       text check (language is null or language in ('en', 'es')),
  -- The site the course was last opened from (helps fill in allowed sites).
  last_origin    text,
  primary key (learner_id, course_id)
);
create index if not exists scorm_progress_client_idx on public.scorm_progress (client_id, last_launch_at desc);

alter table public.scorm_clients enable row level security;
alter table public.scorm_client_packs enable row level security;
alter table public.scorm_learners enable row level security;
alter table public.scorm_progress enable row level security;
-- No policies: only the service role (the app's server) can use these tables.
