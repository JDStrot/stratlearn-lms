import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { currentParent } from "../parent";

/** Everything we hold about one student, as a JSON download for their parent. */
export async function GET(req: NextRequest) {
  const parent = await currentParent();
  if (!parent) return NextResponse.redirect(new URL("/family/login", req.url));
  const id = req.nextUrl.searchParams.get("student") ?? "";
  const db = supabaseAdmin();
  const { data: student } = await db
    .from("learners")
    .select("id, display_name, username, email, birth_year, is_minor, preferred_language, created_at, last_login_at")
    .eq("id", id)
    .eq("org_id", parent.orgId)
    .maybeSingle();
  if (!student) return NextResponse.json({ error: "not found" }, { status: 404 });

  const [completions, progress, certificates, badges, xp, orders] = await Promise.all([
    db.from("completions").select("completed_at, score, seconds_spent, attempts, course_version, courses(title)").eq("learner_id", id),
    db.from("course_progress").select("percent, updated_at, courses(title)").eq("learner_id", id),
    db.from("certificates").select("verify_code, issued_at, courses(title)").eq("learner_id", id),
    db.from("learner_badges").select("earned_at, badges(name)").eq("learner_id", id),
    db.from("learner_course_xp").select("xp, courses(title)").eq("learner_id", id),
    db
      .from("family_orders")
      .select("created_at, product, amount_cents, status, paid_at, consent_at, consent_policy_version, parent_email")
      .eq("learner_id", id),
  ]);
  const body = {
    exported_at: new Date().toISOString(),
    student,
    course_progress: progress.data ?? [],
    completions: completions.data ?? [],
    certificates: certificates.data ?? [],
    badges: badges.data ?? [],
    xp: xp.data ?? [],
    orders_and_consent: orders.data ?? [],
  };
  const name = student.username.replace(/[^a-z0-9.]/gi, "") || "student";
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="${name}-stratlearn-data.json"`,
      "cache-control": "no-store",
    },
  });
}
