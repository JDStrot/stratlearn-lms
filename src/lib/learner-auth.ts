import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "./supabase/admin";
import { DEFAULT_LOGIN_SETTINGS, normalizePhone, type LoginSettings } from "./staff";

/**
 * The extra ways in (email, Google, Apple, text code) use Supabase Auth to
 * prove who someone is. Then we find their learner record and start the
 * normal learner session, so the rest of the app works the same.
 */

export type AuthMatch = { learnerId: string; orgId: string; settings: LoginSettings };

type AuthUser = { id: string; email?: string | null; phone?: string | null };

/** A Supabase client that keeps nothing in cookies (password sign-in check only). */
export function supabaseAnonNoSession() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

/**
 * Finds the learner for a signed-in Supabase user: by the linked account and
 * by the email or mobile number a manager put on file. Every team that has
 * this person's (now proven) email or number is linked to the account, so the
 * learner home can show all of their teams' courses together. Signs in to the
 * most recently used team.
 */
export async function learnerForAuthUser(user: AuthUser): Promise<AuthMatch | null> {
  const db = supabaseAdmin();
  const cols = "id, org_id, auth_user_id, last_login_at, organizations(login_settings)";
  type Row = { id: string; org_id: string; auth_user_id: string | null; last_login_at: string | null; organizations: { login_settings: Partial<LoginSettings> } | null };

  const { data } = await db.from("learners").select(cols).eq("auth_user_id", user.id).eq("is_active", true);
  const rows = (data ?? []) as unknown as Row[];
  const unlinked: Row[] = [];
  if (user.email) {
    const { data: byEmail } = await db.from("learners").select(cols).ilike("email", user.email).eq("is_active", true).is("auth_user_id", null);
    unlinked.push(...((byEmail ?? []) as unknown as Row[]));
  }
  const phone = user.phone ? normalizePhone(user.phone) : null;
  if (phone) {
    const { data: byPhone } = await db.from("learners").select(cols).eq("phone", phone).eq("is_active", true).is("auth_user_id", null);
    unlinked.push(...((byPhone ?? []) as unknown as Row[]).filter((r) => !unlinked.some((u) => u.id === r.id)));
  }
  if (unlinked.length) {
    await db.from("learners").update({ auth_user_id: user.id }).in("id", unlinked.map((r) => r.id));
    rows.push(...unlinked.map((r) => ({ ...r, auth_user_id: user.id })));
  }
  if (!rows.length) return null;
  rows.sort((a, b) => (b.last_login_at ?? "").localeCompare(a.last_login_at ?? ""));
  const pick = rows[0];
  await db.from("learners").update({ last_login_at: new Date().toISOString() }).eq("id", pick.id);
  return {
    learnerId: pick.id,
    orgId: pick.org_id,
    settings: { ...DEFAULT_LOGIN_SETTINGS, ...(pick.organizations?.login_settings ?? {}) },
  };
}

/** Sign-in options switched on for this deployment (providers need dashboard setup first). */
export function providerFlags() {
  return {
    google: process.env.AUTH_GOOGLE === "on",
    apple: process.env.AUTH_APPLE === "on",
    sms: process.env.AUTH_SMS === "on",
  };
}
