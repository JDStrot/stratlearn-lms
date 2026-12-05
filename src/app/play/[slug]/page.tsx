import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { assignedCourses, linkedLearners, requireLearner } from "@/lib/learner";
import { readSession } from "@/lib/session";
import { assignedCourseBySlug } from "@/lib/course-access";
import { Logo } from "@/components/logo";
import { topicOf } from "@/lib/trainer";
import { CoursePlayer } from "./player";
import { AskTrainer } from "./ask-trainer";
import { isFamilyTeam } from "@/lib/family";

export default async function PlayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const learner = await requireLearner();
  const course = await assignedCourseBySlug(learner, slug);
  if (!course) {
    // Signed in as this person's other team? Switch to the team that has the course.
    const session = await readSession();
    if (!session?.kiosk) {
      for (const other of await linkedLearners(learner)) {
        if ((await assignedCourses(other)).some((i) => i.course.slug === slug))
          redirect(`/learn/switch?to=${other.id}&next=/play/${slug}`);
      }
    }
    notFound();
  }
  const es = learner.preferred_language === "es";
  // Students under 18 (Family teams) don't send free-text messages to staff.
  const canAsk = !!topicOf(course.slug) && !(await isFamilyTeam(learner.org_id));

  return (
    <main id="main" className="flex h-dvh flex-col">
      <nav aria-label="Course" className="on-dark flex min-h-[56px] items-center gap-3 px-4">
        <Link href="/learn" className="label rounded-full px-3 py-3 no-underline hover:text-white">
          ← {es ? "Mis cursos" : "My courses"}
        </Link>
        <span className="min-w-0 flex-1 truncate text-center font-serif text-xl text-white">
          {(es && course.title_es) || course.title}
        </span>
        {canAsk && <AskTrainer slug={course.slug} es={es} />}
        <span className="hidden w-[130px] overflow-hidden sm:block [&_img]:w-[130px]">
          <Logo tone="light" />
        </span>
      </nav>
      <CoursePlayer slug={course.slug} lang={learner.preferred_language} title={(es && course.title_es) || course.title} />
    </main>
  );
}
