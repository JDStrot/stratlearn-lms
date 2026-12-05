import "server-only";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "./supabase/admin";
import { readSession } from "./session";
import { loadRetrainRules } from "./retrain";
import { applyRetrainRules, isToDo, learnerStatuses, type AssignmentRow, type CompletionRow, type Status } from "./status";
import { visibleToTeam } from "./private-courses";

export type Learner = {
  id: string;
  org_id: string;
  display_name: string;
  preferred_language: "en" | "es";
  job_role_id: string | null;
  location_id: string | null;
  start_date?: string | null;
  created_at?: string | null;
  /** The sign-in account (email, Google...) this learner is linked to, if any. */
  auth_user_id?: string | null;
};

export type Course = {
  id: string;
  slug: string;
  title: string;
  title_es: string | null;
  minutes: number | null;
  storage_path: string | null;
  version: number;
  /** Set when the course belongs to one team only (private courses update). */
  private_org_id?: string | null;
  /** True when this course gives no certificate. */
  no_certificate?: boolean;
};

/** The signed-in learner, or a redirect to the login page. */
export async function requireLearner(): Promise<Learner> {
  const session = await readSession();
  if (!session) redirect("/");
  const { data } = await supabaseAdmin()
    .from("learners")
    .select("id, org_id, display_name, preferred_language, job_role_id, location_id, start_date, created_at, auth_user_id, organizations(status)")
    .eq("id", session.lid)
    .eq("is_active", true)
    .maybeSingle();
  if (!data) redirect("/");
  // Paused or closed client accounts can't train (records are kept).
  const status = (data.organizations as unknown as { status?: string } | null)?.status;
  if (status && status !== "active") redirect("/?e=paused");
  const { organizations: _org, ...learner } = data;
  void _org;
  return learner as Learner;
}

/**
 * The same person on their other teams: learners linked to the same sign-in
 * account (proven email or phone, see learner-auth.ts). PIN-only learners have
 * no account, so they only ever see their own team. Paused teams are left out.
 */
export async function linkedLearners(learner: Learner): Promise<(Learner & { team: string })[]> {
  if (!learner.auth_user_id) return [];
  const { data } = await supabaseAdmin()
    .from("learners")
    .select("id, org_id, display_name, preferred_language, job_role_id, location_id, start_date, created_at, auth_user_id, organizations(name, status)")
    .eq("auth_user_id", learner.auth_user_id)
    .eq("is_active", true)
    .neq("id", learner.id);
  return (data ?? [])
    .filter((r) => {
      const st = (r.organizations as unknown as { status?: string } | null)?.status;
      return !st || st === "active";
    })
    .map(({ organizations, ...r }) => ({ ...(r as Learner), team: (organizations as unknown as { name: string } | null)?.name ?? "" }));
}

/**
 * Courses assigned to this learner: directly, through their job role or
 * location, or to the whole organization. Repeating training (retraining
 * clocks) shows up as "to do" again once the last completion runs out.
 * Optional courses (a library to browse) come back too, marked optional.
 */
export async function assignedCourses(learner: Learner) {
  const targets = [
    `learner_id.eq.${learner.id}`,
    "and(learner_id.is.null,job_role_id.is.null,location_id.is.null)",
  ];
  if (learner.job_role_id) targets.push(`job_role_id.eq.${learner.job_role_id}`);
  if (learner.location_id) targets.push(`location_id.eq.${learner.location_id}`);

  const db = supabaseAdmin();
  const [{ data: rows }, { data: done }, rules] = await Promise.all([
    db
      .from("assignments")
      .select(
        // "*" keeps this working before and after the retraining database update.
        "*, courses!inner(*)",
      )
      .eq("org_id", learner.org_id)
      .eq("courses.is_published", true)
      .or(targets.join(",")),
    db.from("completions").select("learner_id, course_id, completed_at, course_version").eq("learner_id", learner.id),
    loadRetrainRules(learner.org_id),
  ]);

  const courses = new Map<string, Course>();
  // Another team's private course never reaches this learner, even if assigned by mistake.
  // Paid access that has ended (family test prep: one year) drops off; records stay.
  const now = new Date().toISOString();
  const own = (rows ?? []).filter(
    (row) => visibleToTeam(learner.org_id)(row.courses as unknown as Course) && (!row.expires_at || row.expires_at > now),
  );
  for (const row of own) {
    const course = row.courses as unknown as Course;
    courses.set(course.id, course);
  }
  const assignments = applyRetrainRules(own as AssignmentRow[], rules);
  const statuses = learnerStatuses(learner, assignments, (done ?? []) as CompletionRow[], new Date(), rules.timing, {
    includeOptional: true,
  });
  // Optional courses that came from a pack: which role path (tab) they sit in,
  // so the learner's library can group them the same way.
  const optionalIds = new Set(statuses.filter((st) => st.optional).map((st) => st.courseId));
  const packOf = new Map<string, string>();
  for (const a of own as AssignmentRow[]) if (a.optional && a.pack_id && optionalIds.has(a.course_id)) packOf.set(a.course_id, a.pack_id);
  // A course can sit in more than one path (e.g. a trainers path and an anatomy path).
  const shelf = new Map<string, { path: string; position: number }[]>();
  if (packOf.size) {
    const { data: links } = await db
      .from("pack_courses")
      .select("pack_id, course_id, path, position")
      .in("pack_id", [...new Set(packOf.values())])
      .in("course_id", [...packOf.keys()]);
    for (const l of links ?? []) {
      if (packOf.get(l.course_id) !== l.pack_id) continue;
      shelf.set(l.course_id, [...(shelf.get(l.course_id) ?? []), { path: l.path as string, position: (l.position as number) ?? 0 }]);
    }
  }
  return statuses.map((st) => ({
    course: courses.get(st.courseId)!,
    status: st.status as Status,
    dueAt: st.dueAt,
    recurrenceMonths: st.recurrenceMonths,
    // A course coming up for retraining goes back on the to-do list.
    completedAt: isToDo(st.status) ? null : st.completedAt,
    lastFinishedAt: st.lastFinishedAt,
    retakeAfter: st.retakeAfter,
    optional: st.optional,
    shelves: shelf.get(st.courseId) ?? [],
  }));
}
