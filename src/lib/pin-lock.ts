import { supabaseAdmin } from "@/lib/supabase/admin";

/**
 * After a PIN check fails: if the person is locked out (5 wrong tries), says
 * how long to wait. Null when they aren't locked.
 */
export async function lockedMessage(joinCode: string, username: string): Promise<string | null> {
  const db = supabaseAdmin();
  const { data: org } = await db.from("organizations").select("id").eq("join_code", joinCode.trim().toUpperCase()).maybeSingle();
  if (!org) return null;
  // Escaped so _ and % in a username aren't treated as wildcards.
  const exact = username.trim().replace(/[\\%_]/g, "\\$&");
  const { data: person } = await db
    .from("learners")
    .select("locked_until")
    .eq("org_id", org.id)
    .ilike("username", exact)
    .eq("is_active", true)
    .maybeSingle();
  const left = person?.locked_until ? new Date(person.locked_until).getTime() - Date.now() : 0;
  if (left <= 0) return null;
  const min = Math.ceil(left / 60_000);
  return `Too many wrong PINs. Wait ${min} ${min === 1 ? "minute" : "minutes"}, then try again. Or ask your manager to unlock you now.`;
}
