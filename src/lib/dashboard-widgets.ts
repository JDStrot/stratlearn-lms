/**
 * The panels a team can show on its manager Dashboards page.
 * The most-asked-for ones start on; the rest are there to switch on when a
 * team wants them (Team settings, Dashboard). Stored per team in
 * organizations.dashboard_settings as { widgets: { <id>: true|false } }.
 */
export const DASHBOARD_WIDGETS = [
  { id: "headline", label: "Headline numbers", hint: "Training done, late right now, courses finished, average quiz score.", on: true },
  { id: "status", label: "Where training stands", hint: "Donut of every assigned course: done, due soon, late.", on: true },
  { id: "trend", label: "Done over time", hint: "How the share of finished training moves month to month.", on: true },
  { id: "groups", label: "By role and location", hint: "Who is ahead and who is behind, split by job role and by location.", on: true },
  { id: "retraining", label: "Retraining coming up", hint: "Yearly or every-2-year courses coming due in the next 6 months.", on: true },
  { id: "map", label: "Compliance map", hint: "Percent done for each course at each location.", on: true },
  { id: "courses", label: "Courses at a glance", hint: "Most-finished courses with average score, time and tries.", on: true },
  { id: "signins", label: "People signing in", hint: "Who has opened the app lately, and who never has.", on: true },
  { id: "finished", label: "Courses finished", hint: "How many courses people finished each week or month.", on: false },
  { id: "learning", label: "Time, tries & quiz scores", hint: "How long courses take, first-try pass rate, and the spread of quiz scores.", on: false },
  { id: "language", label: "English & Spanish", hint: "Which language people chose when they finished.", on: false },
  { id: "xp", label: "XP leaderboard", hint: "Top learners by XP this week and all time. Only managers see it. Workers always see their own XP and pearls.", on: false },
] as const;

export type WidgetId = (typeof DASHBOARD_WIDGETS)[number]["id"];
export type DashboardWidgets = Record<WidgetId, boolean>;

export const DEFAULT_WIDGETS = Object.fromEntries(DASHBOARD_WIDGETS.map((w) => [w.id, w.on])) as DashboardWidgets;

/** Saved choices over the defaults. `xpLeaderboard` = the older XP setting, used until the team picks here. */
export function readWidgets(raw: unknown, xpLeaderboard?: boolean): DashboardWidgets {
  const saved = ((raw ?? {}) as { widgets?: Record<string, unknown> }).widgets ?? {};
  const out = { ...DEFAULT_WIDGETS };
  if (xpLeaderboard === true) out.xp = true;
  for (const w of DASHBOARD_WIDGETS) if (typeof saved[w.id] === "boolean") out[w.id] = saved[w.id] as boolean;
  return out;
}
