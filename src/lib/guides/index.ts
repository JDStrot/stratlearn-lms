import { MANAGER_FAQS, WORKER_FAQS } from "./faqs";
import { MANAGER_GROUPS, MANAGER_GUIDES } from "./managers";
import mediaJson from "./media.json";
import type { Audience, Faq, Guide, T } from "./types";
import { WORKER_GROUPS, WORKER_GUIDES } from "./workers";

export type { Audience, Faq, Guide, T } from "./types";

/** Which videos and step pictures exist (written by scripts/guides/record.mjs): video length in seconds per language. */
const media = mediaJson as Record<string, Partial<Record<"en" | "es", number>>>;

export const LIBRARY: Record<Audience, { groups: Record<string, T>; guides: Guide[]; faqs: Faq[] }> = {
  workers: { groups: WORKER_GROUPS, guides: WORKER_GUIDES, faqs: WORKER_FAQS },
  managers: { groups: MANAGER_GROUPS, guides: MANAGER_GUIDES, faqs: MANAGER_FAQS },
};

export const pick = (t: T, es: boolean) => (es && t.es) || t.en;

export function findGuide(slug: string): { guide: Guide; audience: Audience } | null {
  for (const audience of ["workers", "managers"] as const) {
    const guide = LIBRARY[audience].guides.find((g) => g.slug === slug);
    if (guide) return { guide, audience };
  }
  return null;
}

export type GuideMedia = { seconds: number; video: string; captions: string; poster: string; step: (n: number) => string };

/** The guide's video and pictures in this language (else English), or null if it hasn't been recorded. */
export function guideMedia(slug: string, es: boolean): GuideMedia | null {
  const m = media[slug];
  const lang = es && m?.es ? "es" : "en";
  const seconds = m?.[lang];
  if (!seconds) return null;
  const base = `/guides/${slug}/${lang}`;
  return { seconds, video: `${base}.mp4`, captions: `${base}.vtt`, poster: `${base}-poster.webp`, step: (n) => `${base}-${n}.webp` };
}

/** 75 -> "1:15" */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
