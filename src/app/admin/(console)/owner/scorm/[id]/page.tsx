import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { blockedReason, clientById, clientCourses } from "@/lib/scorm";
import { requireOwner } from "../../../../owner-actions";
import { fmtDate } from "../../../../data";
import { PageHead, Stat } from "../../../../ui";
import { ScormClientForm } from "../forms";
import { newScormKey, setScormStatus, startNewYear } from "../actions";

export const metadata = { title: "STRATLEARN · SCORM client" };
export const dynamic = "force-dynamic";

export default async function ScormClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireOwner();
  const c = await clientById(id);
  if (!c) notFound();
  const db = supabaseAdmin();
  const [{ data: packs }, { data: on }, courses, { data: learners }, { data: progress }] = await Promise.all([
    db.from("packs").select("id, title").eq("is_published", true).order("title"),
    db.from("scorm_client_packs").select("pack_id").eq("client_id", id),
    clientCourses(c),
    db.from("scorm_learners").select("id, external_id, name, first_seen, last_seen").eq("client_id", id).order("last_seen", { ascending: false }).limit(5000),
    db.from("scorm_progress").select("learner_id, course_id, launches, last_launch_at, completed_at, score, last_origin").eq("client_id", id).order("last_launch_at", { ascending: false }).limit(20000),
  ]);
  const onIds = (on ?? []).map((p) => p.pack_id as string);
  const myPacks = (packs ?? []).filter((p) => onIds.includes(p.id));
  const rows = progress ?? [];
  const thisYear = (learners ?? []).filter((l) => l.last_seen >= c.period_start);
  const finished = rows.filter((r) => r.completed_at && r.completed_at >= c.period_start).length;
  const sites = [...new Set(rows.map((r) => r.last_origin).filter(Boolean))] as string[];
  const doneBy = new Map<string, number>();
  for (const r of rows) if (r.completed_at) doneBy.set(r.learner_id, (doneBy.get(r.learner_id) ?? 0) + 1);
  const courseTitle = new Map(courses.map((k) => [k.id, k.title]));
  const learnerName = new Map((learners ?? []).map((l) => [l.id, l.name || l.external_id]));
  const why = blockedReason(c);
  const dl = (q: string) => `/admin/owner/scorm/${c.id}/download?${q}`;

  return (
    <>
      <p className="mb-2"><Link href="/admin/owner/scorm" className="label">← SCORM clients</Link></p>
      <PageHead eyebrow="★ SCORM client" title={c.name}>
        <form action={setScormStatus}>
          <input type="hidden" name="id" value={c.id} />
          <input type="hidden" name="status" value={c.status === "active" ? "off" : "active"} />
          <button className={`btn btn-sm ${c.status === "active" ? "btn-ghost" : "btn-primary"}`}>
            {c.status === "active" ? "Switch off" : "Switch back on"}
          </button>
        </form>
      </PageHead>

      {why && (
        <p role="alert" className="mb-6 rounded-[10px] border border-error/30 bg-error/5 px-4 py-3 text-error">
          {why === "off"
            ? "Switched off. Their workers see “ask your HR team” instead of courses. Nothing is deleted."
            : "Their plan end date has passed, so courses don't play. Change the end date below to turn them back on."}
        </p>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Workers this license year" value={`${thisYear.length}${c.worker_cap ? ` / ${c.worker_cap}` : ""}`} tone={c.worker_cap && thisYear.length >= c.worker_cap ? "bad" : undefined} note={`Since ${fmtDate(`${c.period_start}T12:00:00Z`)}`} />
        <Stat label="Courses finished" value={finished} note="This license year" />
        <Stat label="Courses on their plan" value={courses.length} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="mb-2 text-3xl">Download <em>SCORM files</em></h2>
          <p className="mb-4 text-sm text-muted">
            SCORM 1.2. Each course is its own small zip that they upload to their system. The “all” downloads are one zip holding a
            zip per course. Files hold no course content and only work while this client is switched on.
          </p>
          {courses.length ? (
            <div className="flex flex-col gap-3">
              <a href={dl("all=1")} className="btn btn-primary btn-sm self-start" download>
                Download all {courses.length} courses
              </a>
              {!c.all_courses && myPacks.map((p) => (
                <a key={p.id} href={dl(`pack=${p.id}`)} className="label" download>↓ {p.title} pack</a>
              ))}
              <details>
                <summary className="label cursor-pointer text-plum">One course at a time</summary>
                <ul className="mt-2 max-h-80 overflow-y-auto text-sm">
                  {courses.map((k) => (
                    <li key={k.id} className="border-t border-line py-1.5">
                      <a href={dl(`course=${k.slug}`)} download>{k.title}</a>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          ) : (
            <p className="text-sm">Pick their packs (or “every course”) below and save first.</p>
          )}

          <h3 className="mb-2 mt-8 text-2xl">License key</h3>
          <p className="mb-3 break-all font-mono text-sm text-plum">{c.license_key}</p>
          <form action={newScormKey} className="flex flex-col gap-2 text-sm">
            <input type="hidden" name="id" value={c.id} />
            <label className="flex items-start gap-2">
              <input type="checkbox" name="confirm" value="yes" required className="mt-1 accent-[var(--plum)]" />
              <span>Make a new key. Their current files stop working, and they must upload new ones. Use this if their files were shared outside their company.</span>
            </label>
            <button className="btn btn-ghost btn-sm self-start">Make a new key</button>
          </form>

          <h3 className="mb-2 mt-8 text-2xl">Renewal</h3>
          <form action={startNewYear} className="flex flex-col gap-2 text-sm">
            <input type="hidden" name="id" value={c.id} />
            <p>Start a new license year today. The worker count starts again from zero. Remember to move the plan end date too.</p>
            <button className="btn btn-ghost btn-sm self-start">Start new license year</button>
          </form>
        </section>

        <section className="card p-6">
          <h2 className="mb-4 text-3xl">Settings</h2>
          <ScormClientForm c={c} packs={packs ?? []} on={onIds} />
          <h3 className="mb-2 mt-8 text-2xl">Sites seen</h3>
          {sites.length ? (
            <p className="font-mono text-sm">{sites.join(", ")}</p>
          ) : (
            <p className="text-sm text-muted">Shows the web addresses their courses were opened from, after the first launch.</p>
          )}
        </section>
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-3xl">Workers</h2>
        {learners?.length ? (
          <table className="w-full text-left text-sm">
            <thead><tr><th className="py-2">Name</th><th>Their worker ID</th><th>First seen</th><th>Last seen</th><th>Courses finished</th></tr></thead>
            <tbody>
              {learners.map((l) => (
                <tr key={l.id} className="border-t border-line">
                  <td className="py-2">{l.name || "—"}</td><td className="font-mono">{l.external_id}</td>
                  <td>{fmtDate(l.first_seen)}</td><td>{fmtDate(l.last_seen)}</td><td>{doneBy.get(l.id) ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-muted">No one has opened a course yet.</p>
        )}
      </section>

      {!!rows.length && (
        <section className="mt-8">
          <h2 className="mb-3 text-3xl">Recent activity</h2>
          <table className="w-full text-left text-sm">
            <thead><tr><th className="py-2">Worker</th><th>Course</th><th>Opened</th><th>Last opened</th><th>Finished</th><th>Score</th></tr></thead>
            <tbody>
              {rows.slice(0, 100).map((r) => (
                <tr key={`${r.learner_id}-${r.course_id}`} className="border-t border-line">
                  <td className="py-2">{learnerName.get(r.learner_id) ?? ""}</td><td>{courseTitle.get(r.course_id) ?? "(no longer on plan)"}</td>
                  <td>{r.launches}×</td><td>{fmtDate(r.last_launch_at)}</td><td>{r.completed_at ? fmtDate(r.completed_at) : "—"}</td><td>{r.score ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
