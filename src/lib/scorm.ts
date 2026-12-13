import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { signValue, verifyValue } from "@/lib/session";
import { isPublicCourse } from "@/lib/private-courses";

/**
 * Protected SCORM export ("dispatch"). See the migration
 * 20261213000001_scorm_dispatch.sql for the big picture.
 *
 * Flow:
 * 1. A worker opens a tiny SCORM zip in the client's own system. Its
 *    index.html (scorm-package.ts) finds the SCORM API, reads the worker's ID
 *    and name, and posts them with the license key and course name to
 *    /scorm/launch inside a full-page frame.
 * 2. /scorm/launch checks the license (on, not past its end date, worker
 *    limit, allowed site) and sends the frame on to /scorm/c/<pass>, a signed
 *    pass good for 12 hours.
 * 3. /scorm/c/<pass> serves the current version of the course with a small
 *    script (scorm-hook.ts) that saves the worker's place on our server and
 *    reports the finish and score, both to our server and to the zip, which
 *    passes them to the client's system.
 */

export type ScormClient = {
  id: string;
  name: string;
  license_key: string;
  status: "active" | "off";
  worker_cap: number | null;
  allowed_domains: string[];
  all_courses: boolean;
  period_start: string;
  ends_on: string | null;
  notes: string | null;
  created_at: string;
  last_launch_at: string | null;
};

export type ScormCourse = { id: string; slug: string; title: string; title_es: string | null; storage_path: string | null; version: number };

/** The signed pass inside /scorm/c/<pass>. */
export type ScormPass = { k: "scorm"; c: string; l: string; s: string; exp: number };
const PASS_SECONDS = 12 * 60 * 60;

export function makePass(clientId: string, learnerId: string, slug: string) {
  return signValue({ k: "scorm", c: clientId, l: learnerId, s: slug, exp: Math.floor(Date.now() / 1000) + PASS_SECONDS } satisfies ScormPass);
}

export function readPass(token: string | undefined): ScormPass | null {
  const p = verifyValue<ScormPass>(token);
  return p && p.k === "scorm" && p.c && p.l && p.s ? p : null;
}

/** Today's date (UTC) as YYYY-MM-DD. */
const today = () => new Date().toISOString().slice(0, 10);

/** Why a client's zips can't play right now, or null if they can. */
export function blockedReason(c: ScormClient): "off" | "ended" | null {
  if (c.status !== "active") return "off";
  if (c.ends_on && c.ends_on < today()) return "ended";
  return null;
}

/** Cleans a typed site into a bare host name: "https://Acme.com/x" -> "acme.com". */
export function cleanDomain(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .replace(/^\*\./, "")
    .replace(/[/:?#].*$/, "")
    .replace(/\.$/, "");
}

/** True when the site is allowed (or the client allows any site). Subdomains count. */
export function siteAllowed(c: Pick<ScormClient, "allowed_domains">, host: string | null) {
  const list = (c.allowed_domains ?? []).map(cleanDomain).filter(Boolean);
  if (!list.length) return true;
  if (!host) return false;
  const h = cleanDomain(host);
  return list.some((d) => h === d || h.endsWith(`.${d}`));
}

export async function clientByKey(key: string): Promise<ScormClient | null> {
  if (!/^[a-f0-9]{16,64}$/.test(key)) return null;
  const { data } = await supabaseAdmin().from("scorm_clients").select("*").eq("license_key", key).maybeSingle();
  return (data as ScormClient | null) ?? null;
}

export async function clientById(id: string): Promise<ScormClient | null> {
  const { data } = await supabaseAdmin().from("scorm_clients").select("*").eq("id", id).maybeSingle();
  return (data as ScormClient | null) ?? null;
}

/** Courses this client's license covers: all public courses, or the courses in its packs. */
export async function clientCourses(c: Pick<ScormClient, "id" | "all_courses">): Promise<ScormCourse[]> {
  const db = supabaseAdmin();
  const cols = "id, slug, title, title_es, storage_path, version, is_published, private_org_id";
  type Row = ScormCourse & { is_published: boolean; private_org_id?: string | null };
  let rows: Row[] = [];
  if (c.all_courses) {
    const { data } = await db.from("courses").select(cols).eq("is_published", true).order("title").limit(5000);
    rows = (data ?? []) as Row[];
  } else {
    const { data: packs } = await db.from("scorm_client_packs").select("pack_id").eq("client_id", c.id);
    const ids = (packs ?? []).map((p) => p.pack_id as string);
    if (!ids.length) return [];
    const { data } = await db.from("pack_courses").select(`courses(${cols})`).in("pack_id", ids).limit(10000);
    const seen = new Set<string>();
    for (const r of (data ?? []) as unknown as { courses: Row | null }[]) {
      if (r.courses && !seen.has(r.courses.id)) {
        seen.add(r.courses.id);
        rows.push(r.courses);
      }
    }
    rows.sort((a, b) => a.title.localeCompare(b.title));
  }
  return rows
    .filter((r) => r.is_published && r.storage_path && isPublicCourse(r))
    .map(({ id, slug, title, title_es, storage_path, version }) => ({ id, slug, title, title_es, storage_path, version }));
}

/** Different workers who opened a course this license year. */
export async function workersThisYear(c: Pick<ScormClient, "id" | "period_start">) {
  const { count } = await supabaseAdmin()
    .from("scorm_learners")
    .select("id", { count: "exact", head: true })
    .eq("client_id", c.id)
    .gte("last_seen", c.period_start);
  return count ?? 0;
}
