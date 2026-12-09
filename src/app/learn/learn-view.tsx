import Link from "next/link";
import type { Course } from "@/lib/learner";
import { CourseArt } from "./course-art";
import blurbs from "@/lib/course-blurbs.json";

/** One plain sentence about a Lottie course, shown under its card (EN + ES). */
const BLURBS: Record<string, { en: string; es: string }> = blurbs;
import { LocalDate } from "@/components/local-date";
import { XpPearl } from "@/components/xp-pearl";
import { nextRank, rankFor, rankName } from "@/lib/xp-ranks";
import type { LearnerXp } from "@/lib/xp";

export type LearnItem = {
  course: Course;
  dueAt: string | null;
  completedAt: string | null;
  /** Finished before; back on the list for retraining or a retake. */
  lastFinishedAt?: string | null;
  /** A course from the person's other team: its name, and the learner to switch to. */
  team?: { name: string; learnerId: string };
  /** In the person's optional library (free to browse, not required). */
  optional?: boolean;
  /** Optional pack courses: the role paths (tabs) they belong to, for grouping. */
  shelves?: { path: string; position: number }[];
};

/** "front-desk" -> "Front desk" (pack role paths). */
const pathLabel = (p: string) =>
  p.replace(/-/g, " ").replace(/\bhr\b/, "HR").replace(/\b(act|sat)\b/g, (m) => m.toUpperCase()).replace(/^./, (c) => c.toUpperCase());

/** Where a course card goes: straight in, or through the team switch for another team's course. */
const playHref = (i: LearnItem) =>
  i.team ? `/learn/switch?to=${i.team.learnerId}&next=/play/${i.course.slug}` : `/play/${i.course.slug}`;

/** Learner home: greeting band with progress, then courses to do and finished. */
export function LearnView({
  name,
  es,
  items,
  certByCourse = {},
  xp = null,
  preview = false,
}: {
  name: string;
  es: boolean;
  items: LearnItem[];
  certByCourse?: Record<string, string>;
  /** XP saved to their account (null = not set up yet, so nothing shows). */
  xp?: LearnerXp | null;
  /** Manager "view as" mode: same screen, nothing clickable, nothing recorded. */
  preview?: boolean;
}) {
  const Go = preview ? PreviewBox : CourseLink;
  // Required training drives the greeting and progress; optional courses are a library to browse.
  const required = items.filter((i) => !i.optional);
  const todo = required.filter((i) => !i.completedAt);
  const library = items.filter((i) => i.optional && !i.completedAt);
  const done = items.filter((i) => i.completedAt);
  const requiredDone = required.length - todo.length;
  const pct = required.length ? Math.round((requiredDone / required.length) * 100) : 0;
  // Library shelves: one per pack role path (a course can sit on more than one), then any single courses.
  const shelves = new Map<string, { item: LearnItem; position: number }[]>();
  for (const item of library) {
    const spots = item.shelves?.length ? item.shelves : [{ path: "", position: 0 }];
    for (const { path, position } of spots) shelves.set(path, [...(shelves.get(path) ?? []), { item, position }]);
  }
  // Paths A to Z ("front-desk" then "front-desk-add-ons"), loose courses last.
  const shelfList = [...shelves]
    .sort(([a], [b]) => Number(a === "") - Number(b === "") || a.localeCompare(b))
    .map(([path, list]) => [path, list.sort((x, y) => x.position - y.position).map((x) => x.item)] as const);
  const title = (c: Course) => (es && c.title_es) || c.title;
  const blurb = (c: Course) => BLURBS[c.slug]?.[es ? "es" : "en"];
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
                ? required.length === 0 && library.length > 0
                  ? es
                    ? "No tienes cursos obligatorios. Explora tu biblioteca opcional."
                    : "Nothing required right now. Explore your optional library below."
                  : es
                    ? "¡Todo listo! Buen trabajo."
                    : "You're all caught up. Nice work."
                : es
                  ? `Tienes ${todo.length} ${todo.length === 1 ? "curso" : "cursos"} por hacer.`
                  : `You have ${todo.length} ${todo.length === 1 ? "course" : "courses"} to do.`}
            </p>
          </div>
          <div className="flex w-full max-w-sm flex-col gap-5">
          {xp && <XpCard xp={xp} es={es} preview={preview} />}
          {required.length > 0 && (
            <div className="w-full">
              <div className="label mb-2 flex justify-between text-[#efe7ff]">
                <span>{es ? "Progreso" : "Progress"}</span>
                <span>
                  {requiredDone} / {required.length}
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
        </div>
      </section>

      <section className="bg-white">
        <div className="wrap flex flex-col gap-6 py-12 lg:py-16">
          <div>
            <p className="eyebrow">{es ? "Asignados · Por hacer" : "Assigned · Up next"}</p>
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
                ? "No tienes cursos asignados pendientes ahora."
                : "No assigned courses to do right now. New ones will show up here."}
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
                      es={es}
                      title={blurb(course) ? title(course) : undefined}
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
                      {blurb(course) ? (
                        // The course name is in the card art; the sentence says what it's about.
                        <p className="text-[1.05rem] leading-snug">{blurb(course)}</p>
                      ) : (
                        <h3 className="text-[1.7rem]">{title(course)}</h3>
                      )}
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

      {library.length > 0 && (
        <section className="border-t border-line bg-white">
          <div className="wrap flex flex-col gap-6 py-12 lg:py-16">
            <div className="flex flex-col gap-2">
              <p className="eyebrow">{es ? "Opcional · Para explorar" : "Optional · Browse anytime"}</p>
              <h2 className="text-4xl">
                {es ? (
                  <>
                    Tu <em>biblioteca</em> opcional
                  </>
                ) : (
                  <>
                    Your optional <em>library</em>
                  </>
                )}
              </h2>
              <p className="max-w-2xl text-muted">
                {es
                  ? `${library.length} ${library.length === 1 ? "curso" : "cursos"} que puedes tomar cuando quieras. No son obligatorios y no tienen fecha límite.`
                  : `${library.length} ${library.length === 1 ? "course" : "courses"} you can take whenever you like. Not required, no due dates.`}
              </p>
            </div>
            {shelfList.map(([path, list], n) => (
              <details key={path || "more"} open={n === 0} className="group rounded-[14px] border border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 sm:px-5">
                  <span className="text-2xl text-plum">
                    {path ? pathLabel(path) : shelfList.length > 1 ? (es ? "Más cursos" : "More courses") : es ? "Cursos" : "Courses"}
                  </span>
                  <span className="label flex items-center gap-2 text-muted">
                    {list.length} {es ? (list.length === 1 ? "curso" : "cursos") : list.length === 1 ? "course" : "courses"}
                    <span aria-hidden className="transition-transform group-open:rotate-180">▾</span>
                  </span>
                </summary>
                <ul className="grid gap-3 px-3 pb-3 sm:grid-cols-2 sm:px-5 sm:pb-5 lg:grid-cols-3">
                  {list.map((item) => {
                    const { course, lastFinishedAt, team } = item;
                    return (
                      <li key={`${team?.learnerId ?? ""}${course.id}`}>
                        <Go
                          href={playHref(item)}
                          className="card card-hover flex h-full items-center gap-4 p-3 pr-4 text-ink no-underline"
                        >
                          <CourseArt slug={course.slug} es={es} className="h-[60px] w-24 shrink-0 rounded-[10px]" />
                          <span className="flex min-w-0 flex-1 flex-col gap-1">
                            <span className="font-medium leading-snug">{title(course)}</span>
                            <span className="text-sm text-muted">
                              {[
                                course.minutes ? length(course.minutes, es) : null,
                                team?.name ?? null,
                                lastFinishedAt ? (es ? "Repasar" : "Take again") : null,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          </span>
                          <span className="label hidden text-violet sm:inline">{es ? "Ver" : "Open"} →</span>
                        </Go>
                      </li>
                    );
                  })}
                </ul>
              </details>
            ))}
          </div>
        </section>
      )}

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
                        es={es}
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

/** Total XP, pearl rank, progress to the next pearl, streak and a share link. */
function XpCard({ xp, es, preview }: { xp: LearnerXp; es: boolean; preview: boolean }) {
  const rank = rankFor(xp.total);
  const next = nextRank(xp.total);
  const from = rank?.min ?? 0;
  const pct = next ? Math.round(((xp.total - from) / (next.min - from)) * 100) : 100;
  const n = (v: number) => v.toLocaleString(es ? "es-US" : "en-US");
  return (
    <div className="rounded-[18px] border border-white/20 bg-white/10 p-4 text-[#efe7ff]">
      <div className="flex items-center gap-4">
        <XpPearl rank={rank} size={60} className="shrink-0 text-[#efe7ff]" />
        <div className="min-w-0 flex-1">
          <p className="text-2xl font-semibold leading-tight text-white">
            {n(xp.total)} <span className="text-base font-medium text-[#efe7ff]">XP</span>
          </p>
          <p className="text-sm">
            {rank ? rankName(rank, es) : es ? "Tu primera perla te espera" : "Your first pearl is waiting"}
            {xp.streak > 0 && (
              <>
                {" · "}
                {es ? `racha de ${xp.streak} ${xp.streak === 1 ? "día" : "días"}` : `${xp.streak}-day streak`}
              </>
            )}
          </p>
        </div>
      </div>
      {next ? (
        <>
          <div className="progress mt-3" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={es ? "Hacia la próxima perla" : "Toward the next pearl"}>
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1.5 text-xs">
            {es ? `${n(next.min - xp.total)} XP más para la ${rankName(next, es)}` : `${n(next.min - xp.total)} XP to ${rankName(next, es)}`}
          </p>
        </>
      ) : (
        <p className="mt-2 text-xs">{es ? "¡Llegaste a la perla más alta!" : "You reached the top pearl!"}</p>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>{es ? "Gana XP con respuestas correctas y lecciones terminadas." : "Earn XP for right answers and finished lessons."}</span>
        {xp.share && rank && !preview && (
          <Link href={`/share/${xp.share}`} className="font-semibold text-white underline underline-offset-2">
            {es ? "Compartir mi perla" : "Share my pearl"}
          </Link>
        )}
      </div>
    </div>
  );
}

/**
 * A course card link. Never prefetched: a link to another team's course goes
 * through /learn/switch, which changes who is signed in, so a browser fetching
 * it ahead of time (as iPads did for every card on screen) would quietly switch
 * teams and make this team's courses "not found". Team switches are full page
 * loads so the new sign-in cookie is in place before the course opens.
 */
function CourseLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  if (href.startsWith("/learn/switch"))
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  return (
    <Link href={href} prefetch={false} className={className}>
      {children}
    </Link>
  );
}

function PreviewBox({ className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return <div className={className}>{children}</div>;
}
