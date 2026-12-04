import "server-only";
import { supabaseAdmin } from "./supabase/admin";
import { readWidgets, type DashboardWidgets } from "./dashboard-widgets";

/** Which Dashboards panels a team shows. Works before the database update (defaults). */
export async function loadDashboardWidgets(orgId: string): Promise<{ widgets: DashboardWidgets; ready: boolean }> {
  const db = supabaseAdmin();
  const [dash, xp] = await Promise.all([
    db.from("organizations").select("dashboard_settings").eq("id", orgId).maybeSingle(),
    db.from("organizations").select("xp_settings").eq("id", orgId).maybeSingle(),
  ]);
  const xpOn = (xp.error ? null : (xp.data?.xp_settings as { leaderboard?: unknown } | null))?.leaderboard === true;
  return { widgets: readWidgets(dash.error ? null : dash.data?.dashboard_settings, xpOn), ready: !dash.error };
}
