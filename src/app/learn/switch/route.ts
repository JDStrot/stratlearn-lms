import { NextResponse, type NextRequest } from "next/server";
import { requireLearner, linkedLearners } from "@/lib/learner";
import { readSession, startSession } from "@/lib/session";

/**
 * Opens a course from the person's other team: /learn/switch?to=<learner id>&next=/play/<slug>.
 * Only to a learner linked to the same sign-in account (see linkedLearners),
 * never on a shared tablet. Progress and completions then save to that team.
 */
export async function GET(req: NextRequest) {
  // A browser fetching this link ahead of time must not switch teams.
  if (isPrefetch(req)) return new NextResponse(null, { status: 204, headers: { "cache-control": "no-store" } });
  const me = await requireLearner();
  const session = await readSession();
  const to = req.nextUrl.searchParams.get("to") ?? "";
  const nextRaw = req.nextUrl.searchParams.get("next") ?? "/learn";
  const next = /^\/(play\/[a-z0-9-]+|learn)$/.test(nextRaw) ? nextRaw : "/learn";
  const target = session?.kiosk ? undefined : (await linkedLearners(me)).find((l) => l.id === to);
  if (target) await startSession(target.id, target.org_id, true);
  return NextResponse.redirect(new URL(next, req.nextUrl.origin));
}

/** Next.js link prefetches and browser speculative loads (Safari, Chrome). */
function isPrefetch(req: NextRequest) {
  const h = req.headers;
  return (
    h.get("next-router-prefetch") === "1" ||
    /prefetch|prerender/i.test(h.get("sec-purpose") ?? "") ||
    /prefetch/i.test(h.get("purpose") ?? "")
  );
}
