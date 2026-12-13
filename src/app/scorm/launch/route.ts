import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { blockedReason, clientByKey, clientCourses, makePass, siteAllowed, workersThisYear } from "@/lib/scorm";
import { scormProblemPage } from "@/lib/scorm-page";

/**
 * Start of a SCORM launch. The zip's index.html posts a form here, into its
 * full-page frame, with the license key, course name and the worker's ID and
 * name from the client's system. If the license allows it, the frame moves on
 * to the course (/scorm/c/<pass>); if not, it shows a short message.
 */
export async function POST(req: NextRequest) {
  const f = await req.formData().catch(() => null);
  const str = (k: string) => String(f?.get(k) ?? "").trim();
  const lang = str("lang").toLowerCase().startsWith("es") ? "es" : "en";
  const key = str("key").toLowerCase();
  const slug = str("course");
  const sid = str("sid").slice(0, 200);
  const name = str("name").slice(0, 200);

  const client = await clientByKey(key);
  if (!client) return scormProblemPage("off", lang);
  const blocked = blockedReason(client);
  if (blocked) return scormProblemPage(blocked, lang);
  if (!sid) return scormProblemPage("worker", lang);

  // The site the zip runs on (the page that posted this form).
  const from = req.headers.get("origin");
  const host = hostOf(from && from !== "null" ? from : req.headers.get("referer"));
  if (!siteAllowed(client, host)) return scormProblemPage("site", lang);

  const course = (await clientCourses(client)).find((c) => c.slug === slug);
  if (!course) return scormProblemPage("course", lang);

  const db = supabaseAdmin();
  const now = new Date().toISOString();
  const { data: existing } = await db
    .from("scorm_learners")
    .select("id, last_seen")
    .eq("client_id", client.id)
    .eq("external_id", sid)
    .maybeSingle();
  // A worker counts toward the limit once per license year.
  const countedAlready = !!existing && existing.last_seen >= client.period_start;
  if (!countedAlready && client.worker_cap != null && (await workersThisYear(client)) >= client.worker_cap)
    return scormProblemPage("full", lang);

  let learnerId = existing?.id as string | undefined;
  if (learnerId) {
    await db.from("scorm_learners").update({ last_seen: now, ...(name ? { name } : {}) }).eq("id", learnerId);
  } else {
    const { data, error } = await db
      .from("scorm_learners")
      .upsert({ client_id: client.id, external_id: sid, name: name || null, last_seen: now }, { onConflict: "client_id,external_id" })
      .select("id")
      .single();
    if (error || !data) {
      console.error("scorm learner save failed", error);
      return scormProblemPage("missing", lang);
    }
    learnerId = data.id as string;
  }

  const { data: prog } = await db.from("scorm_progress").select("launches").eq("learner_id", learnerId).eq("course_id", course.id).maybeSingle();
  if (prog) {
    await db
      .from("scorm_progress")
      .update({ launches: (prog.launches ?? 0) + 1, last_launch_at: now, last_origin: host })
      .eq("learner_id", learnerId)
      .eq("course_id", course.id);
  } else {
    await db
      .from("scorm_progress")
      .insert({ learner_id: learnerId, course_id: course.id, client_id: client.id, launches: 1, last_origin: host });
  }
  await db.from("scorm_clients").update({ last_launch_at: now }).eq("id", client.id);

  const to = new URL(`/scorm/c/${makePass(client.id, learnerId, course.slug)}`, req.nextUrl.origin);
  to.searchParams.set("lang", lang);
  return NextResponse.redirect(to, 303);
}

function hostOf(url: string | null) {
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}
