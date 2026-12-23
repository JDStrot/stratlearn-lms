import { supabaseServer } from "@/lib/supabase/server";

/**
 * True when this manager signed in by email link (or Google/Apple), so they
 * have proven who they are and may not know a password. Call it after
 * requireStaff(), which checks the session is real. Anything unclear is false.
 */
export async function signedInWithoutPassword(): Promise<boolean> {
  const { data } = await (await supabaseServer()).auth.getSession();
  try {
    const claims = JSON.parse(Buffer.from(data.session!.access_token.split(".")[1], "base64url").toString());
    const methods = (claims.amr as { method?: string }[]).map((m) => m.method);
    return methods.length > 0 && methods.every((m) => m === "otp" || m === "magiclink" || m === "oauth");
  } catch {
    return false;
  }
}
