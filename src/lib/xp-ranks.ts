/**
 * Pearl ranks earned from total XP across all courses.
 * A typical 5 to 8 minute Lottie course gives about 250 to 350 XP:
 * 10 per first-try answer, 5 after a miss, +5 on a combo of 3 or more in a
 * row, and +10 for each finished lesson.
 */
export type XpRank = {
  rank: number;
  min: number;
  en: string;
  es: string;
  /** Pearl colors: light, mid, deep. */
  colors: [string, string, string];
};

export const XP_RANKS: XpRank[] = [
  { rank: 1, min: 100, en: "Sand Pearl", es: "Perla de arena", colors: ["#FFF8EC", "#F1DDBB", "#C9A774"] },
  { rank: 2, min: 500, en: "Silver Pearl", es: "Perla de plata", colors: ["#FFFFFF", "#DCE3EA", "#93A2B3"] },
  { rank: 3, min: 1500, en: "Gold Pearl", es: "Perla de oro", colors: ["#FFF6D6", "#F6CF5A", "#C08A12"] },
  { rank: 4, min: 4000, en: "Rainbow Pearl", es: "Perla arcoíris", colors: ["#FFF0FA", "#C7E8FF", "#B48CF0"] },
  { rank: 5, min: 10000, en: "Moon Pearl", es: "Perla lunar", colors: ["#F7F3FF", "#C9B8F5", "#5B3DA8"] },
];

/** The highest rank reached with this much XP (null before the first one). */
export function rankFor(xp: number): XpRank | null {
  let best: XpRank | null = null;
  for (const r of XP_RANKS) if (xp >= r.min) best = r;
  return best;
}

/** The next rank to reach (null after the last one). */
export function nextRank(xp: number): XpRank | null {
  return XP_RANKS.find((r) => xp < r.min) ?? null;
}

export const rankName = (r: XpRank, es: boolean) => (es ? r.es : r.en);
