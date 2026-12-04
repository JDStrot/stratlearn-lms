import { canManageTeam, requireStaff } from "@/lib/staff";
import { loadTeam } from "../../data";
import { teamInsights, type Filter } from "../../insights";
import { TeamDashboard, type Board } from "./team-dashboard";
import { teamXp } from "@/lib/xp";
import { loadDashboardWidgets } from "@/lib/dashboard-settings";
import { teamTz } from "@/lib/team-time";

export const metadata = { title: "STRATLEARN · Dashboards" };

export default async function Dashboards({ searchParams }: { searchParams: Promise<Filter> }) {
  const f = await searchParams;
  const s = await requireStaff();
  const team = await loadTeam(s.org.id, s.locationIds);
  const { widgets } = await loadDashboardWidgets(s.org.id);
  const [d, xp] = await Promise.all([teamInsights(team, s.org.id, f), widgets.xp ? teamXp(s.org.id, teamTz()) : null]);
  // XP leaderboard: active people this manager can see, in the picked role and location.
  let board: Board | null = null;
  if (widgets.xp && xp) {
    const people = team.people.filter(
      (p) => p.is_active && (!f.role || p.job_role_id === f.role) && (!f.location || p.location_id === f.location),
    );
    const top = (m: Map<string, number>) =>
      people
        .map((p) => ({ id: p.id, name: p.display_name, xp: m.get(p.id) ?? 0, total: xp.all.get(p.id) ?? 0 }))
        .filter((r) => r.xp > 0)
        .sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name))
        .slice(0, 10);
    board = { week: top(xp.week), all: top(xp.all) };
  }
  return <TeamDashboard orgName={s.org.name} roles={team.roles} locations={team.locations} d={d} f={f} board={board} show={widgets} canEdit={canManageTeam(s)} />;
}
