-- XP points that count: saved to each learner's account, added up across all
-- courses, with daily totals (for streaks and the team leaderboard) and pearl
-- ranks a learner can share.
-- Add-only: three new tables, one settings column and one function. Safe to run more than once.
-- The app keeps working before this runs (XP just isn't saved or shown yet).

-- XP earned in each course. Lottie courses keep a running XP number in their
-- saved progress; "seen" is the last number the course reported, so only new
-- XP is added. A fresh save (retraining, a new device) starts again at 0.
create table if not exists public.learner_course_xp (
  learner_id uuid not null references public.learners(id) on delete cascade,
  org_id     uuid not null references public.organizations(id) on delete cascade,
  course_id  uuid not null references public.courses(id) on delete cascade,
  xp         int  not null default 0 check (xp >= 0),
  seen       int  not null default 0 check (seen >= 0),
  updated_at timestamptz not null default now(),
  primary key (learner_id, course_id)
);
create index if not exists learner_course_xp_org on public.learner_course_xp (org_id);

-- XP earned per day (the learner's own calendar day), for streaks and
-- "this week" on the leaderboard.
create table if not exists public.learner_xp_days (
  learner_id uuid not null references public.learners(id) on delete cascade,
  org_id     uuid not null references public.organizations(id) on delete cascade,
  day        date not null,
  xp         int  not null default 0 check (xp >= 0),
  primary key (learner_id, day)
);
create index if not exists learner_xp_days_org_day on public.learner_xp_days (org_id, day);

-- Pearl ranks earned from total XP (1 = Sand ... 5 = Moon), with a public
-- share link like course pearls have.
create table if not exists public.learner_xp_ranks (
  learner_id  uuid not null references public.learners(id) on delete cascade,
  rank        smallint not null check (rank between 1 and 9),
  earned_at   timestamptz not null default now(),
  share_token text not null unique default encode(extensions.gen_random_bytes(12), 'hex'),
  primary key (learner_id, rank)
);

-- Team XP settings: { "leaderboard": true|false } (leaderboard on by default).
alter table public.organizations
  add column if not exists xp_settings jsonb not null default '{}'::jsonb;

alter table public.learner_course_xp enable row level security;
alter table public.learner_xp_days   enable row level security;
alter table public.learner_xp_ranks  enable row level security;
-- No policies: only the app's server (secret key) reads and writes these.

-- Adds a course's newly reported XP in one safe step. Returns the XP added.
-- Caps: 400 per report (more than any one lesson gives) and 3,000 per course,
-- so a broken or tampered course can't flood the leaderboard.
create or replace function public.add_course_xp(p_learner uuid, p_org uuid, p_course uuid, p_xp int, p_day date)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  cur  public.learner_course_xp;
  gain int;
begin
  if p_xp is null or p_xp < 0 or p_xp > 1000000 then
    return 0;
  end if;
  insert into public.learner_course_xp (learner_id, org_id, course_id)
    values (p_learner, p_org, p_course)
    on conflict do nothing;
  select * into cur from public.learner_course_xp
    where learner_id = p_learner and course_id = p_course
    for update;
  if p_xp > cur.seen then
    gain := p_xp - cur.seen;      -- new XP on the same save
  elsif p_xp < cur.seen then
    gain := p_xp;                 -- a fresh save started over at 0
  else
    gain := 0;
  end if;
  gain := greatest(0, least(gain, 400, 3000 - cur.xp));
  update public.learner_course_xp
    set seen = p_xp, xp = xp + gain, updated_at = now()
    where learner_id = p_learner and course_id = p_course;
  if gain > 0 then
    insert into public.learner_xp_days (learner_id, org_id, day, xp)
      values (p_learner, p_org, p_day, gain)
      on conflict (learner_id, day) do update set xp = public.learner_xp_days.xp + excluded.xp;
  end if;
  return gain;
end;
$$;

revoke execute on function public.add_course_xp(uuid, uuid, uuid, int, date) from public, anon, authenticated;
