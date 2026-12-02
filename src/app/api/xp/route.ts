import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { assignedCourses, type Learner } from "@/lib/learner";
import { addCourseXp, cleanDay } from "@/lib/xp";

/**
 * XP from a Lottie course: { slug, xp, day }.
 * "xp" is the course's own running XP number from its saved progress (sent
 * after each finished lesson by course-hook.ts); the database adds only what's
 * new. "day" is the learner's calendar day, for streaks.
 */
export async function POST(req: NextRequest) {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { slug?: string; xp?: number; day?: string } | null;
  if (!body?.slug || typeof body.xp !== "number" || !Number.isFinite(body.xp) || body.xp < 0) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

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

  const gained = await addCourseXp(learner, item.course.id, body.xp, cleanDay(body.day));
  return NextResponse.json({ ok: true, gained });
}
