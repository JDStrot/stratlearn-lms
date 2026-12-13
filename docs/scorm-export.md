# Protected SCORM export

For clients who keep their own HR system or LMS (BambooHR, TalentLMS, Docebo,
Cornerstone and so on) and want to run STRATLEARN courses inside it.

## How it works

1. In the owner portal, open **SCORM clients** and add the client: worker
   limit, plan end date, which packs (or every course), and optionally the web
   address of their training system.
2. Download their SCORM 1.2 files (one zip per course, or one zip of zips for
   all courses or a pack) and send them to the client to upload.
3. Each zip holds no course content, only the client's license key and the
   course name. When a worker opens it, it reads the worker's ID and name from
   their system and opens the real course from learn.stratlearn.co.
4. learn.stratlearn.co checks that the client is switched on, the plan has not
   ended, the worker limit is not used up and (if set) the course was opened
   from their own site. Then it plays the current version of the course,
   saves the worker's place, and sends the finish and score back to their
   system (`cmi.core.lesson_status` = passed, `cmi.core.score.raw` 0-100).

## Controls

- **Switch off / back on**: one button. Off = workers see "ask your HR team".
- **Plan end date**: courses stop playing the day after.
- **Worker limit**: different workers per license year. Workers already counted
  this year can always keep going. **Start new license year** resets the count.
- **Allowed sites**: e.g. `acme.bamboohr.com` (subdomains count). Leave blank at
  first; the client page lists "Sites seen" after their first test.
- **Make a new key**: their old files stop working (use if files leak).

## What stays in the full platform only

XP, pearl badges, share cards, STRATLEARN certificates, Ask a trainer,
reminders, retraining clocks and manager dashboards. The client's own system
keeps the training record. The EN | ES switch and fine print still work.

## Tech notes

- Tables: `scorm_clients`, `scorm_client_packs`, `scorm_learners`,
  `scorm_progress` (migration `20261213000001_scorm_dispatch.sql`).
- Routes: `POST /scorm/launch` (form from the zip), `GET /scorm/c/<pass>`
  (course with `scorm-hook.ts`), `POST /api/scorm/save`.
- `/scorm/*` may be framed by any site (see `next.config.ts`); all other pages
  stay same-site only.
- Zips point at `https://learn.stratlearn.co` (override with `SCORM_BASE_URL`).
- Workers need internet; the course always loads from STRATLEARN.
