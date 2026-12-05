import { assignedCourses, linkedLearners, requireLearner } from "@/lib/learner";
import type { LearnItem } from "./learn-view";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LearnView } from "./learn-view";
import { IdleSignOut } from "./kiosk";
import { readSession } from "@/lib/session";
import { learnerXp } from "@/lib/xp";
import { loadOrgSettings } from "@/lib/org-settings";
import { isFamilyTeam } from "@/lib/family";

export default async function LearnPage() {
  const learner = await requireLearner();
  const own: LearnItem[] = await assignedCourses(learner);
  // The same person on other teams (same sign-in email): their courses show here too.
  // Not on a shared tablet: there the session stays on one team (see /learn/switch).
  const kiosk = !!(await readSession())?.kiosk;
  const others = kiosk ? [] : await linkedLearners(learner);
  const theirs = await Promise.all(
    others.map(async (o) =>
      (await assignedCourses(o)).map((i): LearnItem => ({ ...i, team: { name: o.team, learnerId: o.id } })),
    ),
  );
  // A team's own private courses (custom training) come first, then everything else in order.
  const items = [...own, ...theirs.flat()]
    .map((i, n) => ({ i, n }))
    .sort((a, b) => Number(!a.i.course.private_org_id) - Number(!b.i.course.private_org_id) || a.n - b.n)
    .map(({ i }) => i);
  const es = learner.preferred_language === "es";
  const xpRaw = await learnerXp(learner.id, (await loadOrgSettings(learner.org_id)).records.time_zone);
  // Students under 18 (Family teams): no public share link for their pearl rank.
  const xp = xpRaw && (await isFamilyTeam(learner.org_id)) ? { ...xpRaw, share: null } : xpRaw;

  // Newest certificate per finished course, for the "Certificate" link.
  // Keyed by course id for this team, and by learner id + course id for other teams.
  const { data: certs } = await supabaseAdmin()
    .from("certificates")
    .select("learner_id, course_id, verify_code, issued_at")
    .in("learner_id", [learner.id, ...others.map((o) => o.id)])
    .order("issued_at", { ascending: false });
  const certByCourse: Record<string, string> = {};
  for (const c of certs ?? []) certByCourse[(c.learner_id === learner.id ? "" : c.learner_id) + c.course_id] ??= c.verify_code;

  // The team's own policies and plans: the library ones, plus any tied to their courses.
  const mine = new Set(own.map((i) => i.course.id));
  const { data: docRows } = await supabaseAdmin()
    .from("org_documents")
    .select("id, title, course_id")
    .eq("org_id", learner.org_id)
    .eq("visible_to_learners", true)
    .order("title");
  const docs = (docRows ?? []).filter((d) => !d.course_id || mine.has(d.course_id));
  const courseTitle = new Map(own.map((i) => [i.course.id, (es && i.course.title_es) || i.course.title]));

  return (
    <>
      <SiteHeader es={es} />
      {kiosk && <IdleSignOut />}
      <LearnView name={learner.display_name} es={es} items={items} certByCourse={certByCourse} xp={xp} />
      {docs.length > 0 && (
        <section className="wrap pb-12">
          <h2 className="mb-4 text-3xl">{es ? "Planes y políticas de tu empresa" : "Your company's plans and policies"}</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {docs.map((d) => (
              <li key={d.id}>
                <a href={`/files/${d.id}`} target="_blank" rel="noreferrer" className="card card-hover flex flex-col gap-1 p-4 no-underline">
                  <span className="font-medium text-ink">{d.title}</span>
                  {d.course_id && <span className="text-sm text-muted">{es ? "Para" : "For"} {courseTitle.get(d.course_id)}</span>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <SiteFooter es={es} />
    </>
  );
}
