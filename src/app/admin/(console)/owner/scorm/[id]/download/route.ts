import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { clientById, clientCourses } from "@/lib/scorm";
import { courseZip, zip, zipName } from "@/lib/scorm-package";
import { requireOwner } from "../../../../../owner-actions";

/**
 * Downloads a SCORM client's files: ?course=<slug> (one zip), ?pack=<id> or
 * ?all=1 (one zip holding a zip per course). Owner only.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const c = await clientById(id);
  if (!c) return new NextResponse("Not found", { status: 404 });
  const q = req.nextUrl.searchParams;
  // Zips always point at the main site, so they keep working from any preview.
  const base = process.env.SCORM_BASE_URL || (req.nextUrl.hostname === "localhost" ? req.nextUrl.origin : "https://learn.stratlearn.co");
  let courses = await clientCourses(c);
  const file = (slug: string, title: string) => courseZip({ base, key: c.license_key, slug, title });
  const safe = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "client";

  let name: string;
  let body: Buffer;
  const slug = q.get("course");
  if (slug) {
    const k = courses.find((x) => x.slug === slug);
    if (!k) return new NextResponse("That course isn't on this client's plan.", { status: 404 });
    name = zipName(k.slug);
    body = file(k.slug, k.title);
  } else {
    const pack = q.get("pack");
    let label = "all-courses";
    if (pack) {
      const { data } = await supabaseAdmin().from("pack_courses").select("course_id, packs(slug)").eq("pack_id", pack);
      const ids = new Set((data ?? []).map((r) => r.course_id as string));
      courses = courses.filter((k) => ids.has(k.id));
      label = ((data?.[0] as { packs?: { slug?: string } } | undefined)?.packs?.slug ?? "pack");
    } else if (q.get("all") !== "1") {
      return new NextResponse("Pick a course or pack.", { status: 400 });
    }
    if (!courses.length) return new NextResponse("No courses to download.", { status: 404 });
    name = `stratlearn-${safe(c.name)}-${label}-scorm12.zip`;
    body = zip(courses.map((k) => ({ name: zipName(k.slug), data: file(k.slug, k.title) })));
  }
  return new NextResponse(new Uint8Array(body), {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "private, no-store",
    },
  });
}
