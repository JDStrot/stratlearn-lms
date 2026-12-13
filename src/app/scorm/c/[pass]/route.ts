import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { blockedReason, clientById, clientCourses, readPass } from "@/lib/scorm";
import { scormProblemPage } from "@/lib/scorm-page";
import { scormHook } from "@/lib/scorm-hook";
import { disclaimerBoth } from "@/lib/disclaimers";

/**
 * Plays a course inside a client's own system (SCORM export). The pass in the
 * address comes from /scorm/launch. Always serves the course's current
 * version, so updates reach every client without new zips.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ pass: string }> }) {
  const { pass: token } = await params;
  const lang = req.nextUrl.searchParams.get("lang") === "es" ? "es" : "en";
  const pass = readPass(token);
  if (!pass) return scormProblemPage("expired", lang);
  const client = await clientById(pass.c);
  if (!client) return scormProblemPage("off", lang);
  const blocked = blockedReason(client);
  if (blocked) return scormProblemPage(blocked, lang);
  const course = (await clientCourses(client)).find((c) => c.slug === pass.s);
  if (!course?.storage_path) return scormProblemPage("course", lang);

  const db = supabaseAdmin();
  const [{ data: prog }, file] = await Promise.all([
    db.from("scorm_progress").select("state, completed_at, score").eq("learner_id", pass.l).eq("course_id", course.id).maybeSingle(),
    db.storage.from("courses").download(course.storage_path),
  ]);
  if (file.error || !file.data) {
    console.error("scorm course download failed", course.storage_path, file.error);
    return scormProblemPage("missing", lang);
  }

  const hook = scormHook({
    pass: token,
    learnerId: pass.l,
    slug: course.slug,
    courseVersion: course.version,
    completed: !!prog?.completed_at,
    score: (prog?.score as number | null) ?? null,
    saved: prog?.state ?? null,
    fine: disclaimerBoth(course.slug),
  });
  return new NextResponse(hook + (await file.data.text()), {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
      // Shown inside the client's system (another site), so framing is allowed here.
      "content-security-policy": "frame-ancestors *; base-uri 'self'; object-src 'none'",
      "referrer-policy": "no-referrer",
    },
  });
}
