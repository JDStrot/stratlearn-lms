import "server-only";
import { supabaseAdmin } from "./supabase/admin";
import { XP_RANKS } from "./xp-ranks";

/**
 * XP saved to the learner's account (see 20261203000001_xp_points.sql).
 * Every read here is best-effort: before the database update runs, the tables
 * don't exist and learners simply see no XP yet.
 */

/** "2026-12-02" in a time zone. */
export function dayIn(tz: string, d = new Date()) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/**
 * The learner's calendar day as the course reported it, if it is believable
 * (within a day of now). Otherwise today in UTC.
 */
export function cleanDay(raw: unknown) {
  const today = new Date().toISOString().slice(0, 10);
  if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return today;
  return [addDays(today, -1), today, addDays(today, 1)].includes(raw) ? raw : today;
}

/** Adds a course's reported XP; also records any pearl ranks just reached. Returns XP added. */
export async function addCourseXp(learner: { id: string; org_id: string }, courseId: string, xp: number, day: string) {
  const db = supabaseAdmin();
  const { data, error } = await db.rpc("add_course_xp", {
    p_learner: learner.id,
    p_org: learner.org_id,
    p_course: courseId,
    p_xp: Math.round(xp),
    p_day: day,
  });
  if (error) {
    if (!/does not exist|schema cache|Could not find/.test(error.message)) console.error("add_course_xp", error.message);
    return 0;
  }
  const gained = typeof data === "number" ? data : 0;
  if (gained > 0) {
    const total = await totalXp(learner.id);
    const reached = XP_RANKS.filter((r) => total >= r.min).map((r) => ({ learner_id: learner.id, rank: r.rank }));
    if (reached.length) await db.from("learner_xp_ranks").upsert(reached, { onConflict: "learner_id,rank", ignoreDuplicates: true });
  }
  return gained;
}

export async function totalXp(learnerId: string) {
  const { data } = await supabaseAdmin().from("learner_course_xp").select("xp").eq("learner_id", learnerId);
  return (data ?? []).reduce((a, r) => a + (r.xp ?? 0), 0);
}

export type LearnerXp = {
  total: number;
  /** Days in a row with XP, ending today or yesterday. */
  streak: number;
  /** XP in the last 7 days, today included. */
  week: number;
  /** Share link token for the highest pearl rank reached. */
  share: string | null;
};

/** One learner's XP summary for their home page. Null before the database update. */
export async function learnerXp(learnerId: string, tz: string): Promise<LearnerXp | null> {
  const db = supabaseAdmin();
  const today = dayIn(tz);
  const [courses, days, ranks] = await Promise.all([
    db.from("learner_course_xp").select("xp").eq("learner_id", learnerId),
    db.from("learner_xp_days").select("day, xp").eq("learner_id", learnerId).gte("day", addDays(today, -400)).order("day", { ascending: false }),
    db.from("learner_xp_ranks").select("rank, share_token").eq("learner_id", learnerId).order("rank", { ascending: false }).limit(1),
  ]);
  if (courses.error) return null;
  const total = (courses.data ?? []).reduce((a, r) => a + (r.xp ?? 0), 0);
  const list = (days.data ?? []).filter((d) => d.xp > 0).map((d) => String(d.day));
  const have = new Set(list);
  // A streak still counts if today's XP isn't in yet. The course may also report a day ahead of the team's zone.
  let streak = 0;
  let cur = have.has(addDays(today, 1)) ? addDays(today, 1) : have.has(today) ? today : addDays(today, -1);
  while (have.has(cur)) {
    streak++;
    cur = addDays(cur, -1);
  }
  const weekStart = addDays(today, -6);
  const week = (days.data ?? []).filter((d) => String(d.day) >= weekStart).reduce((a, d) => a + (d.xp ?? 0), 0);
  return { total, streak, week, share: ranks.data?.[0]?.share_token ?? null };
}

export type BoardRow = { learnerId: string; xp: number };

/** XP per learner on a team: last 7 days and all time. Null before the database update. */
export async function teamXp(orgId: string, tz: string) {
  const db = supabaseAdmin();
  const since = addDays(dayIn(tz), -6);
  const [all, week] = await Promise.all([
    db.from("learner_course_xp").select("learner_id, xp").eq("org_id", orgId).limit(100000),
    db.from("learner_xp_days").select("learner_id, xp").eq("org_id", orgId).gte("day", since).limit(100000),
  ]);
  if (all.error) return null;
  const sum = (rows: { learner_id: string; xp: number }[]) => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(r.learner_id, (m.get(r.learner_id) ?? 0) + (r.xp ?? 0));
    return m;
  };
  return { all: sum(all.data ?? []), week: sum(week.data ?? []) };
}

export type XpSettings = { leaderboard: boolean };

/** Team XP settings (leaderboard on unless a manager turned it off). */
export async function loadXpSettings(orgId: string): Promise<XpSettings> {
  const { data, error } = await supabaseAdmin().from("organizations").select("xp_settings").eq("id", orgId).maybeSingle();
  const raw = (error ? null : data?.xp_settings) as Record<string, unknown> | null;
  return { leaderboard: raw?.leaderboard !== false };
}
