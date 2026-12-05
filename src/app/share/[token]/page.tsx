/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LocalDate } from "@/components/local-date";
import { XpPearl } from "@/components/xp-pearl";
import { XP_RANKS } from "@/lib/xp-ranks";
import { isFamilyTeam } from "@/lib/family";

/**
 * Public "I finished a course" card a learner can share: /share/<token>.
 * Shows only their first name, the course and the date. No scores.
 * The same link style also shares an XP pearl rank (first name, pearl, date).
 */
async function load(token: string) {
  const clean = token.toLowerCase().replace(/[^a-f0-9]/g, "");
  if (!clean) return null;
  const { data } = await supabaseAdmin()
    .from("learner_badges")
    .select("earned_at, learners(display_name, org_id), badges(courses(*))")
    .eq("share_token", clean)
    .maybeSingle();
  if (!data) return loadRank(clean);
  const one = <T,>(v: T | T[] | null | undefined): T | undefined => (Array.isArray(v) ? v[0] : (v ?? undefined));
  const badge = one(data.badges as unknown as { courses: unknown } | { courses: unknown }[]);
  type C = { slug: string; title: string; private_org_id?: string | null };
  const course = one(badge?.courses as C | C[] | undefined);
  if (!course || course.private_org_id) return null; // private courses have no public card
  // Students under 18 (Family teams) have no public cards, even from an old link.
  if (await isFamilyTeam(one(data.learners as unknown as { org_id: string } | { org_id: string }[])?.org_id)) return null;
  const name = (one(data.learners as unknown as { display_name: string } | { display_name: string }[])?.display_name ?? "").trim().split(/\s+/)[0] || "Someone";
  return { kind: "course" as const, name, course, earned: data.earned_at as string };
}

/** An XP pearl rank card (learner_xp_ranks). */
async function loadRank(token: string) {
  const { data, error } = await supabaseAdmin()
    .from("learner_xp_ranks")
    .select("rank, earned_at, learners(display_name, org_id)")
    .eq("share_token", token)
    .maybeSingle();
  if (error || !data) return null;
  const rank = XP_RANKS.find((r) => r.rank === data.rank);
  if (!rank) return null;
  const who = data.learners as unknown as { display_name: string; org_id: string } | { display_name: string; org_id: string }[] | null;
  if (await isFamilyTeam((Array.isArray(who) ? who[0] : who)?.org_id)) return null;
  const name = ((Array.isArray(who) ? who[0] : who)?.display_name ?? "").trim().split(/\s+/)[0] || "Someone";
  return { kind: "rank" as const, name, rank, earned: data.earned_at as string };
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const d = await load((await params).token);
  if (!d) return { title: "Course finished" };
  if (d.kind === "rank") {
    const title = `${d.name} earned the ${d.rank.en}`;
    const description = `${d.rank.min.toLocaleString("en-US")}+ XP of training with STRATLEARN.`;
    return { title, description, openGraph: { title, description, images: [`/xp/pearl-${d.rank.rank}.jpg`] }, robots: { index: false } };
  }
  const title = `${d.name} finished ${d.course.title}`;
  return {
    title,
    description: "Completed with STRATLEARN.",
    openGraph: { title, description: "Completed with STRATLEARN.", images: [`/course-art/${d.course.slug}.jpg`] },
    robots: { index: false },
  };
}

export default async function SharePage({ params }: { params: Promise<{ token: string }> }) {
  const d = await load((await params).token);
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex flex-1 items-center bg-mist py-16">
        <section className="card mx-auto w-[calc(100%-32px)] max-w-md overflow-hidden text-center shadow-soft">
          {d?.kind === "rank" ? (
            <div className="p-8">
              <XpPearl rank={d.rank} size={160} className="mx-auto" />
              <p className="eyebrow mt-4">✦ Pearl earned</p>
              <h1 className="mt-3 text-3xl">
                {d.name} earned the <em>{d.rank.en}</em>
              </h1>
              <p className="mt-3 text-muted">
                {d.rank.min.toLocaleString("en-US")}+ XP of training · <LocalDate iso={d.earned} />
              </p>
            </div>
          ) : d ? (
            <>
              <img src={`/course-art/${d.course.slug}.jpg`} alt="" width={944} height={590} className="aspect-[16/10] w-full object-cover" />
              <div className="p-8">
                <p className="eyebrow">✦ Course complete</p>
                <h1 className="mt-3 text-3xl">
                  {d.name} finished <em>{d.course.title}</em>
                </h1>
                <p className="mt-3 text-muted">
                  <LocalDate iso={d.earned} />
                </p>
              </div>
            </>
          ) : (
            <div className="p-8">
              <h1 className="text-3xl">Link not found</h1>
              <p className="mt-2 text-muted">This share link doesn&apos;t work anymore.</p>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
