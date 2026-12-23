# Resource center

How-to videos, step-by-step guides and FAQs for workers (English and Spanish) and managers (English).

- Public page: `/resources` (tabs for workers and managers), one page per guide at `/resources/<slug>`.
- In the manager console: the **Resource center** tab (`/admin/help`), which also has the printable quick-start.
- The old `/help` page now sends people to `/resources`.

## Change the words

Everything is in `src/lib/guides/`:

| File | What it holds |
| --- | --- |
| `workers.ts` | Worker guides, `en` and `es` side by side |
| `managers.ts` | Manager guides |
| `faqs.ts` | Both sets of FAQs |
| `media.json` | Which videos exist and how long they are (written by the recorder, don't edit) |

A step's `text` is used three ways: on the page, as the caption on the video, and read out by the narrator.
So **if you change a step's text or a title, film that guide again**. Notes, tips, intros and FAQs are only on the page.

A guide with no video still works. The page just leaves the video and pictures out.

## Film a guide again

Do this when a screen in the app changes or a step is reworded. The videos are made by a script that clicks through
the real app with a made-up team (Riverside Fitness), so nobody has to record their screen.

The recorder only runs against a **local** copy. `seed.sql` wipes and refills its made-up team before every video.
Never point it at the live database.

1. Start a local Supabase with the migrations applied, then `npm run sync-courses` so the courses are there.
2. `npm run build && npm start` with `.env.local` pointing at it.
3. One time: `pip install kokoro-onnx soundfile pillow numpy`, install `ffmpeg` and `psql`, and download
   `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the kokoro-onnx releases on GitHub.
   The narrators (`VOICES` in `voice.mjs`: Puck in English, Dora in Spanish) are AI voices (Kokoro, Apache 2.0) that run on your own computer. Nothing is sent anywhere.
4. Set these, then run:

```bash
export GUIDES_APP=http://localhost:3000
export GUIDES_DB="-h localhost -p 54322 -U postgres -d postgres"   # psql connection
export SESSION_SECRET=...                                          # same as .env.local
export GUIDES_VOICE=/tmp/guides/voice

node scripts/guides/voice.mjs | python scripts/guides/voice.py kokoro-v1.0.onnx voices-v1.0.bin $GUIDES_VOICE
node scripts/guides/record.mjs reset-pin          # one guide
node scripts/guides/record.mjs --dry              # check every guide still works, make nothing
```

The local sign-in service needs the two made-up managers. `seed.sql` adds them to a bare `auth.users` table with
`id`, `email` and `pw` columns; with the full Supabase stack, create them with the password in `record.mjs` instead.

Files land in `public/guides/<slug>/`: the video, captions (`.vtt`), a preview picture and one picture per step.

## Add a guide

1. Add it to `workers.ts` or `managers.ts`.
2. Add a scene with the same slug to `scripts/guides/scenes-workers.mjs` or `scenes-managers.mjs`, with one function
   per step.
3. Make the voice lines and film it, as above.
