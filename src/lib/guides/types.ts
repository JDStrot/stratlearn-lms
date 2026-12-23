/** Text in English, plus Spanish for everything workers read. */
export type T = { en: string; es?: string };

/**
 * One how-to (SOP) in the Resource center.
 *
 * `steps` is the single source for the written guide, the video's voice and
 * the video's captions: scripts/guides/record.mjs reads each step out loud and
 * plays the matching action from scripts/guides/scenes-*.mjs. After changing a
 * step, record that guide again (see docs/resource-center.md).
 *
 * Small markup only: **button or label** and [link](/path).
 */
export type Guide = {
  slug: string;
  group: string;
  title: T;
  intro: T;
  /** Only owners and admins can do this one. */
  adminOnly?: boolean;
  steps: { text: T; note?: T }[];
  tips?: T[];
  /** Related guides. */
  see?: string[];
  /** Extra words people might search for. */
  words?: string;
};

export type Faq = { group: string; q: T; a: T; see?: string[] };

export type Audience = "workers" | "managers";
