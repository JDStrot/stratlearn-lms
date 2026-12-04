-- Which panels each team shows on its manager Dashboards page.
-- { "widgets": { "<panel id>": true|false } }; missing ids use the app's defaults
-- (most-used panels on; XP leaderboard, time & tries, languages, courses finished off).
alter table public.organizations
  add column if not exists dashboard_settings jsonb not null default '{}'::jsonb;
