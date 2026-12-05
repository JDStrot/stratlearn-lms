import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type Parent = { userId: string; email: string; name: string | null; orgId: string };

/** The signed-in parent (emailed-link sign-in), or null. Works before the database update too. */
export async function currentParent(): Promise<Parent | null> {
  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user?.email) return null;
  const db = supabaseAdmin();
  const email = user.email.toLowerCase();
  const cols = "org_id, parent_user_id, parent_name";
  let { data, error } = await db.from("family_accounts").select(cols).eq("parent_user_id", user.id).limit(1).maybeSingle();
  if (!data && !error) ({ data, error } = await db.from("family_accounts").select(cols).eq("parent_email", email).limit(1).maybeSingle());
  if (error || !data) return null;
  if (data.parent_user_id !== user.id) await db.from("family_accounts").update({ parent_user_id: user.id }).eq("org_id", data.org_id);
  return { userId: user.id, email, name: data.parent_name, orgId: data.org_id };
}
