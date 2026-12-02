-- Optional assignments: courses a team makes available to browse, apart from
-- required training. Optional rows have no due date or retraining clock, send
-- no reminders, and are left out of reports and compliance numbers. When the
-- same course is also required for someone, the required assignment wins.
alter table public.assignments
  add column if not exists optional boolean not null default false;
