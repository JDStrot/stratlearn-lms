import Link from "next/link";
import type { Course } from "@/lib/learner";
import { CourseArt } from "./course-art";
import { LocalDate } from "@/components/local-date";

export type LearnItem = {
  course: Course;
  dueAt: string | null;
  completedAt: string | null;
  /** Finished before; back on the list for retraining or a retake. */
  lastFinishedAt?: string | null;
  /** A course from the person's other team: its name, and the learner to switch to. */
  team?: { name: string; learnerId: string };
};

/** Where a course card goes: straight in, or through the team switch for another team's course. */
const playHref = (i: LearnItem) =>
  i.team ? `/learn/switch?to=${i.team.learnerId}&next=/play/${i.course.slug}` : `/play/${i.course.slug}`;

/** Learner home: greeting band with progress, then courses to do and finished. */
export function LearnView({
  name,
  es,
  items,
  certByCourse = {},
  preview = false,
}: {
  name: string;
  es: boolean;
  items: LearnItem[];
  certByCourse?: Record<string, string>;
  /** Manager "view as" mode: same screen, nothing clickable, nothing recorded. */
  preview?: boolean;
}) {
  const Go = preview ? PreviewBox : Link;
  const todo = items.filter((i) => !i.completedAt);
  const done = items.filter((i) => i.completedAt);
  const pct = items.length ? Math.round((done.length / items.length) * 100) : 0;
  const title = (c: Course) => (es && c.title_es) || c.title;
  const date = (d: string) => <LocalDate iso={d} lang={es ? "es" : "en"} opts={{ month: "short", day: "numeric" }} />;

  return (
    <main id="main" className="flex-1">
      <section className="on-dark">
        <div className="wrap flex flex-col gap-6 py-12 lg:flex-row lg:items-end lg:justify-between lg:py-16">
          <div className="flex flex-col gap-3">
            <p className="eyebrow">✦ {es ? "Mi aprendizaje" : "My learning"}</p>
            <h1 className="text-[2.6rem] sm:text-6xl">
              {es ? "Hola, " : "Hi, "}
              <em>{name}</em>.
            </h1>
            <p className="text-lg">
              {todo.length === 0
                ? es
                  ? "¡Todo listo! Buen trabajo."
                  : "You're all caught up. Nice work."
                : es
                  ? `Tienes ${todo.length} ${todo.length === 1 ? "curso" : "cursos"} por hacer.`
                  : `You have ${todo.length} ${todo.length === 1 ? "course" : "courses"} to do.`}
            </p>
          </div>
          {items.length > 0 && (
            <div className="w-full max-w-sm">
              <div className="label mb-2 flex justify-between text-[#efe7ff]">
                <span>{es ? "Progreso" : "Progress"}</span>
                <span>
                  {done.length} / {items.length}
                </span>
              </div>
              <div
                className="progress"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="bg-white">
        <div className="wrap flex flex-col gap-6 py-12 lg:py-16">
          <div>
            <p className="eyebrow">{es ? "Por hacer" : "Up next"}</p>
            <h2 className="mt-2 text-4xl">
              {es ? (
                <>
                  Tus <em>cursos</em>
                </>
              ) : (
                <>
                  Your <em>courses</em>
                </>
              )}
            </h2>
          </div>
          {todo.length === 0 ? (
            <p className="card bg-mist p-6 text-muted">
              {es
                ? "No tienes cursos pendientes ahora."
                : "Nothing to do right now. New courses will show up here."}
            </p>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {todo.map((item) => {
                const { course, dueAt, lastFinishedAt, team } = item;
                return (
                <li key={`${team?.learnerId ?? ""}${course.id}`}>
                  <Go
                    href={playHref(item)}
                    className="card card-hover flex h-full flex-col overflow-hidden text-ink no-underline"
                  >
                    <CourseArt
                      slug={course.slug}
                      className="aspect-[16/10] border-b border-line"
                    />
                    <div className="flex flex-1 flex-col gap-4 p-6">
                      <div className="flex flex-wrap gap-2">
                        {course.minutes ? (
                          <span className="chip">{length(course.minutes, es)}</span>
                        ) : null}
                        {lastFinishedAt ? (
                          <span className="chip">{es ? "Repaso" : "Retraining"}</span>
                        ) : null}
                        {team ? <span className="chip">{team.name}</span> : null}
                        {dueAt ? (
                          <span className="chip">
                            {es ? "Vence" : "Due"} {date(dueAt)}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="text-[1.7rem]">{title(course)}</h3>
                      <span className="btn btn-primary btn-sm mt-auto self-start">
                        {es ? "Empezar" : "Start"}
                      </span>
                    </div>
                  </Go>
                </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {done.length > 0 && (
        <section className="bg-mist">
          <div className="wrap flex flex-col gap-6 py-12 lg:py-16">
            <div>
              <p className="eyebrow">{es ? "Logros" : "Achievements"}</p>
              <h2 className="mt-2 text-4xl">
                {es ? (
                  <>
                    Ya <em>terminados</em>
                  </>
                ) : (
                  <>
                    Already <em>finished</em>
                  </>
                )}
              </h2>
            </div>
            <ul className="grid gap-3 md:grid-cols-2">
              {done.map((item) => {
                const { course, completedAt, team } = item;
                const code = certByCourse[`${team?.learnerId ?? ""}${course.id}`] ?? (team ? undefined : certByCourse[course.id]);
                return (
                  <li
                    key={`${team?.learnerId ?? ""}${course.id}`}
                    className="card card-hover flex items-center gap-4 p-3 pr-5"
                  >
                    <span className="relative shrink-0">
                      <CourseArt
                        slug={course.slug}
                        className="h-[60px] w-24 rounded-[10px]"
                      />
                      <span
                        aria-hidden
                        className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full bg-plum text-sm text-lilac ring-2 ring-white"
                      >
                        ✦
                      </span>
                    </span>
                    <Go
                      href={playHref(item)}
                      className="flex-1 text-ink no-underline hover:text-violet"
                    >
                      <span className="block font-medium">{title(course)}</span>
                      {team && <span className="block text-sm text-muted">{team.name}</span>}
                      {completedAt && (
                        <span className="text-sm text-muted">
                          {es ? "Terminado" : "Finished"}{" "}
                          <LocalDate iso={completedAt} lang={es ? "es" : "en"} time opts={{ month: "short", day: "numeric" }} /> ·{" "}
                          {es ? "Repasar" : "Review"}
                        </span>
                      )}
                    </Go>
                    {code && (
                      <Link
                        href={`/verify/${code}`}
                        className="chip no-underline hover:border-violet"
                      >
                        {es ? "Certificado" : "Certificate"}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}

// Course length for the card chip: "7 min", "1 hr", "2 hr", "1 hr 30 min".
// Courses that must meet a state minimum (California 1 or 2 hours,
// Connecticut 2 hours) show hours so the label matches the law.
function length(minutes: number, es: boolean) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hr = es ? (h === 1 ? "hora" : "horas") : "hr";
  return m ? `${h} ${hr} ${m} min` : `${h} ${hr}`;
}

function PreviewBox({ className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return <div className={className}>{children}</div>;
}
