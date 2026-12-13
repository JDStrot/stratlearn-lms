import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { blockedReason, clientById, readPass } from "@/lib/scorm";

const MAX_STATE = 200_000; // characters of saved place per worker per course

/**
 * Saves a SCORM worker's place in a course, and their finish and score
 * (sent by scorm-hook.ts from inside the course page, which runs on this site).
 */
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && origin !== req.nextUrl.origin) return new NextResponse(null, { status: 403 });
  const body = (await req.json().catch(() => null)) as {
    pass?: string;
    v?: number;
    items?: Record<string, string | null>;
    complete?: { score?: number; lang?: string };
  } | null;
  const pass = readPass(body?.pass);
  if (!pass) return NextResponse.json({ error: "expired" }, { status: 401 });
  const client = await clientById(pass.c);
  if (!client || blockedReason(client)) return NextResponse.json({ error: "off" }, { status: 403 });

  const db = supabaseAdmin();
  const { data: course } = await db.from("courses").select("id, version").eq("slug", pass.s).maybeSingle();
  if (!course) return NextResponse.json({ error: "course" }, { status: 404 });
  const { data: prog } = await db
    .from("scorm_progress")
    .select("state, completed_at")
    .eq("learner_id", pass.l)
    .eq("course_id", course.id)
    .maybeSingle();
  if (!prog) return NextResponse.json({ error: "not_launched" }, { status: 404 });

  const update: Record<string, unknown> = {};
  if (body?.items && typeof body.items === "object" && Object.keys(body.items).length) {
    const old = prog.state as { v?: number; items?: Record<string, string> } | null;
    const items: Record<string, string> = old?.v === course.version && old?.items ? { ...old.items } : {};
    for (const [k, v] of Object.entries(body.items)) {
      if (typeof k !== "string" || k.length > 200) continue;
      if (v == null) delete items[k];
      else if (typeof v === "string") items[k] = v;
    }
    const state = { v: course.version, items };
    if (JSON.stringify(state).length > MAX_STATE) return NextResponse.json({ error: "too_big" }, { status: 413 });
    update.state = state;
  }
  if (body?.complete && !prog.completed_at) {
    const sc = Number(body.complete.score);
    update.completed_at = new Date().toISOString();
    update.score = Number.isFinite(sc) ? Math.max(0, Math.min(100, Math.round(sc))) : null;
    update.language = body.complete.lang === "es" ? "es" : "en";
  }
  if (Object.keys(update).length) {
    const { error } = await db.from("scorm_progress").update(update).eq("learner_id", pass.l).eq("course_id", course.id);
    if (error) return NextResponse.json({ error: "save" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
