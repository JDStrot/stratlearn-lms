-- Private courses (2026-12-02)
-- A course can belong to one team only (custom or one-off training). Other teams
-- never see it: not in the assign picker, team settings, the public course list
-- or the public catalog. A course can also skip the certificate.
-- Safe to run twice. Run it in the Supabase SQL editor BEFORE merging the code.

alter table public.courses
  add column if not exists private_org_id uuid references public.organizations(id) on delete cascade,
  add column if not exists no_certificate boolean not null default false;

create index if not exists courses_private_org_idx on public.courses (private_org_id) where private_org_id is not null;

-- The public catalog no longer lists private courses.
drop policy if exists "published courses are public" on public.courses;
create policy "published courses are public" on public.courses
  for select using (is_published and private_org_id is null);

-- Badges of private courses aren't public either.
drop policy if exists "badges are public" on public.badges;
create policy "badges are public" on public.badges
  for select using (
    course_id is null
    or exists (select 1 from public.courses c where c.id = course_id and c.private_org_id is null)
  );
