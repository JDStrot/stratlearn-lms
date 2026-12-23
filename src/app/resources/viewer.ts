import "server-only";
import { whoIsSignedIn } from "@/components/site-header";
import { readSession } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";

/** Who is looking at the Resource center, and whether to show it in Spanish. */
export async function resourceViewer(lang?: string) {
  const who = await whoIsSignedIn();
  let es = lang === "es";
  if (!lang && who?.kind === "learner") {
    const session = await readSession();
    const { data } = await supabaseAdmin().from("learners").select("preferred_language").eq("id", session!.lid).maybeSingle();
    es = data?.preferred_language === "es";
  }
  return { who: who?.kind ?? null, es };
}
