/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { assignedCourses, type Learner } from "@/lib/learner";
import { siteOrigin } from "@/lib/origin";
import { studentAccess, type Test } from "@/lib/family";
import type { TestResult } from "@/lib/test-results";
import { currentParent } from "./parent";
import { DeleteStudent, NewPin, StudentEmail } from "./forms";

export const metadata = { title: "STRATLEARN · Family", robots: { index: false } };
export const dynamic = "force-dynamic";

const day = (iso?: string | Date | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";

/** The parent's page: each student's progress, practice test scores, sign-in help, renew, export, delete. */
export default async function FamilyPage() {
  const parent = await currentParent();
  if (!parent) redirect("/family/login");
  const db = supabaseAdmin();
  const [{ data: org }, { data: kids }] = await Promise.all([
    db.from("organizations").select("name, join_code").eq("id", parent.orgId).single(),
    db
      .from("learners")
      .select("id, org_id, display_name, username, email, qr_token, preferred_language, job_role_id, location_id, start_date, created_at, last_login_at")
      .eq("org_id", parent.orgId)
      .order("created_at"),
  ]);
  const origin = await siteOrigin();

  const students = await Promise.all(
    (kids ?? []).map(async (k) => {
      const [items, ends, { data: done }] = await Promise.all([
        assignedCourses(k as unknown as Learner),
        studentAccess(k.id),
        // "*" works before and after the practice-test results update (completions.result).
        db.from("completions").select("*, courses(slug, title)").eq("learner_id", k.id).order("completed_at", { ascending: false }),
      ]);
      type Done = {
        score: number | null;
        completed_at: string;
        result?: TestResult | null;
        courses: { slug: string; title: string } | null;
      };
      const finished = (done ?? []) as unknown as Done[];
      const tests = finished.filter((c) => /practice-test/.test(c.courses?.slug ?? ""));
      const lessons = items.filter((i) => !/practice-test/.test(i.course.slug));
      return {
        ...k,
        ends,
        total: lessons.length,
        doneCount: lessons.filter((i) => i.status === "done").length,
        recent: finished.filter((c) => !/practice-test/.test(c.courses?.slug ?? "")).slice(0, 5),
        tests,
        qr: await QRCode.toDataURL(`${origin}/q/${k.qr_token}`, { margin: 1, width: 300, color: { dark: "#2b1745" } }),
      };
    }),
  );
  const active = (d?: Date) => !!d && d.getTime() > Date.now();

  return (
    <>
      <SiteHeader extra={<Link href="/family" className="inline-flex min-h-[44px] items-center rounded-full px-3 text-plum no-underline">Family</Link>} />
      <main id="main" className="flex-1 bg-paper">
        <div className="wrap flex flex-col gap-8 py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">✦ {org?.name ?? "Family"}</p>
              <h1 className="mt-2 text-[2.4rem] sm:text-5xl">Your <em>students</em></h1>
              <p className="mt-2 text-muted">Signed in as {parent.email}. Team code {org?.join_code}.</p>
            </div>
            <Link href="/family/buy" className="btn btn-primary btn-sm">Add a student</Link>
          </div>

          {students.length === 0 && <p className="text-lg">No students yet. <Link href="/family/buy">Add one</Link>.</p>}

          {students.map((s) => {
            const first = s.display_name.split(/\s+/)[0];
            const tests: Test[] = ["sat", "act"];
            return (
              <section key={s.id} aria-labelledby={`s-${s.id}`} className="card flex flex-col gap-6 p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 id={`s-${s.id}`} className="text-3xl text-plum">{s.display_name}</h2>
                    <p className="text-sm text-muted">
                      Sign-in name {s.username}
                      {s.last_login_at ? ` · last signed in ${day(s.last_login_at)}` : " · hasn't signed in yet"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tests.map((t) =>
                      active(s.ends[t]) ? (
                        <span key={t} className="rounded-full bg-mist px-3 py-1 text-sm text-plum">
                          {t.toUpperCase()} until {day(s.ends[t])}
                        </span>
                      ) : s.ends[t] ? (
                        <span key={t} className="rounded-full border border-error/30 px-3 py-1 text-sm text-error">
                          {t.toUpperCase()} ended {day(s.ends[t])}
                        </span>
                      ) : null,
                    )}
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="flex flex-col gap-3">
                    <h3 className="label text-plum">Lessons</h3>
                    <p className="text-2xl">
                      {s.doneCount} <span className="text-muted">of {s.total} done</span>
                    </p>
                    <div className="h-2 overflow-hidden rounded-full bg-mist" aria-hidden="true">
                      <div className="h-full rounded-full bg-violet" style={{ width: `${s.total ? Math.round((s.doneCount / s.total) * 100) : 0}%` }} />
                    </div>
                    {s.recent.length > 0 && (
                      <ul className="flex flex-col gap-1 text-[0.95rem]">
                        {s.recent.map((c, i) => (
                          <li key={i}>
                            {c.courses?.title} <span className="text-muted">· {day(c.completed_at)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex flex-col gap-3">
                    <h3 className="label text-plum">Practice tests</h3>
                    {s.tests.length ? (
                      <ul className="flex flex-col gap-1 text-[0.95rem]">
                        {s.tests.map((c, i) => {
                          const [total, ...parts] = c.result?.boxes ?? [];
                          return (
                            <li key={i}>
                              {c.courses?.title}:{" "}
                              {total ? (
                                <>
                                  <strong>{total[1]}</strong>
                                  {parts.length > 0 && <span className="text-muted"> ({parts.map((b) => `${b[0]} ${b[1]}`).join(", ")})</span>}
                                </>
                              ) : c.score != null ? (
                                <>
                                  <strong>{c.score}%</strong> correct
                                </>
                              ) : (
                                <span className="text-muted">finished</span>
                              )}{" "}
                              <span className="text-muted">· {day(c.completed_at)}</span>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-muted">None yet. Scores show here once {first} finishes a full practice test.</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {tests.map((t) => (
                    <Link key={t} href={`/family/buy?plan=${t}&student=${s.id}`} className="btn btn-ghost btn-sm">
                      {active(s.ends[t]) ? `Renew ${t.toUpperCase()}` : `Add ${t.toUpperCase()}`}
                    </Link>
                  ))}
                </div>

                <details className="rounded-[12px] border border-line p-4">
                  <summary className="cursor-pointer font-medium text-plum">Sign-in help for {first}</summary>
                  <div className="mt-4 grid gap-6 sm:grid-cols-[auto_1fr]">
                    <figure className="flex flex-col items-center gap-2">
                      <img src={s.qr} alt={`Sign-in QR code for ${first}`} width={150} height={150} className="rounded-[10px] border border-line" />
                      <figcaption className="text-center text-sm text-muted">Scan with {first}&apos;s phone</figcaption>
                    </figure>
                    <div className="flex flex-col gap-4">
                      <p className="text-[0.95rem]">
                        At learn.stratlearn.co: team code <strong>{org?.join_code}</strong>, name <strong>{s.username}</strong>, and their PIN.
                      </p>
                      <NewPin student={s.id} />
                      <StudentEmail student={s.id} email={s.email ?? ""} />
                    </div>
                  </div>
                </details>

                <details className="rounded-[12px] border border-line p-4">
                  <summary className="cursor-pointer font-medium text-plum">{first}&apos;s data</summary>
                  <div className="mt-4 flex flex-col gap-4">
                    <p className="text-[0.95rem]">
                      We keep only {first}&apos;s name, sign-in name, birth year, optional email and course progress. We never sell it,
                      never show ads, and never email {first} anything but sign-in and course emails.
                    </p>
                    <a href={`/family/export?student=${s.id}`} className="btn btn-ghost btn-sm self-start">Download {first}&apos;s data</a>
                    <DeleteStudent student={s.id} first={first} />
                  </div>
                </details>
              </section>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
