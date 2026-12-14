import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { assignedCourses, type Learner } from "@/lib/learner";
import type { CloudSaves } from "@/lib/course-hook";

/**
 * Small updates from the course player while a course is open:
 *  - { slug, seconds }        active time since the last update (capped)
 *  - { slug, failed, score }  a final check that was not passed
 *  - { slug, save }           a copy of one of the course's own saves
 *                             ({ key, value, at }), so the learner can pick
 *                             up on another device (see course-hook.ts)
 * Both are best-effort: if the database hasn't had the time-and-tries
 * update yet, this quietly does nothing.
 */
export async function POST(req: NextRequest) {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as
    | { slug?: string; seconds?: number; failed?: boolean; score?: number; lang?: string; save?: unknown }
    | null;
  if (!body?.slug) return NextResponse.json({ error: "missing slug" }, { status: 400 });

  const db = supabaseAdmin();
  const { data: learner } = await db
    .from("learners")
    .select("id, org_id, display_name, preferred_language, job_role_id, location_id, start_date, created_at")
    .eq("id", session.lid)
    .eq("is_active", true)
    .maybeSingle();
  if (!learner) return NextResponse.json({ error: "not signed in" }, { status: 401 });
  const item = (await assignedCourses(learner as Learner)).find((i) => i.course.slug === body.slug);
  if (!item) return NextResponse.json({ error: "course not assigned" }, { status: 404 });
  const courseId = item.course.id;

  if (body.failed) {
    // The course's own final check was not passed: a failed try. Counts toward
    // the team's try limit, like a score under the team's passing bar does.
    const score = typeof body.score === "number" && body.score >= 0 && body.score <= 100 ? Math.round(body.score) : null;
    const { error } = await db.from("course_attempts").insert({
      org_id: learner.org_id,
      learner_id: learner.id,
      course_id: courseId,
      course_version: item.course.version,
      kind: "attempt",
      score,
    });
    if (error) console.warn("failed try not saved", error.message);
  }

  if (body.save) {
    const saved = await keepSave(db, learner.id, courseId, body.save);
    if (!saved) return NextResponse.json({ error: "save not kept" }, { status: 400 });
  }

  // Never trust more than 2 minutes per update; the player sends every 30 seconds.
  const add = Math.max(0, Math.min(120, Math.round(Number(body.seconds) || 0)));
  if (add) {
    const { data: row, error } = await db
      .from("course_progress")
      .select("seconds_spent")
      .eq("learner_id", learner.id)
      .eq("course_id", courseId)
      .maybeSingle();
    if (error) {
      console.warn("time not saved", error.message);
    } else if (row) {
      await db
        .from("course_progress")
        .update({ seconds_spent: (row.seconds_spent ?? 0) + add })
        .eq("learner_id", learner.id)
        .eq("course_id", courseId);
    } else {
      await db.from("course_progress").insert({ learner_id: learner.id, course_id: courseId, seconds_spent: add });
    }
  }
  return NextResponse.json({ ok: true });
}

/** Most saves kept per learner and course (a course uses one or two; old rounds drop off). */
const MAX_SAVES = 6;
/** Largest single save kept. A full practice test is well under this. */
const MAX_SAVE_CHARS = 200_000;

/**
 * Keeps a copy of one course save in course_progress.state.saves, keyed by the
 * browser key (which already names the learner, course version and round).
 * A key must belong to this learner and course. Newest MAX_SAVES are kept.
 */
async function keepSave(db: ReturnType<typeof supabaseAdmin>, learnerId: string, courseId: string, raw: unknown) {
  const x = raw as { key?: unknown; value?: unknown; at?: unknown };
  if (typeof x?.key !== "string" || typeof x.value !== "string" || typeof x.at !== "number") return false;
  if (!x.key.startsWith(`sl:${learnerId}:`) || x.key.length > 300 || x.value.length > MAX_SAVE_CHARS) return false;
  const at = Math.min(Math.round(x.at), Date.now() + 60_000);

  const { data: row, error } = await db
    .from("course_progress")
    .select("state")
    .eq("learner_id", learnerId)
    .eq("course_id", courseId)
    .maybeSingle();
  if (error) return false;
  const state = (row?.state && typeof row.state === "object" ? row.state : {}) as { saves?: CloudSaves };
  const saves: CloudSaves = { ...(state.saves ?? {}) };
  if ((saves[x.key]?.at ?? 0) > at) return true; // a newer copy is already kept
  saves[x.key] = { v: x.value, at };
  const keep = Object.entries(saves)
    .sort((a, b) => b[1].at - a[1].at)
    .slice(0, MAX_SAVES);
  const next = { ...state, saves: Object.fromEntries(keep) };
  const { error: saveError } = row
    ? await db.from("course_progress").update({ state: next }).eq("learner_id", learnerId).eq("course_id", courseId)
    : await db.from("course_progress").insert({ learner_id: learnerId, course_id: courseId, state: next });
  if (saveError) console.warn("course save not kept", saveError.message);
  return !saveError;
}
