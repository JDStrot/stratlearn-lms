import { LIBRARY, clock, findGuide, guideMedia, pick, type Audience } from "@/lib/guides";
import type { LibraryFaq, LibraryGuide } from "./library";

/** One audience's guides and FAQs in one language, ready for <Library>. */
export function libraryProps(audience: Audience, es: boolean) {
  const { groups, guides, faqs } = LIBRARY[audience];
  return {
    es,
    groups: Object.entries(groups).map(([id, name]) => ({ id, name: pick(name, es) })),
    guides: guides.map((g): LibraryGuide => {
      const m = guideMedia(g.slug, es);
      return {
        slug: g.slug,
        group: g.group,
        title: pick(g.title, es),
        intro: pick(g.intro, es),
        text: [...g.steps.flatMap((s) => [s.text, s.note]), ...(g.tips ?? [])].map((t) => (t ? pick(t, es).replaceAll("**", "") : "")).join(" ") + ` ${g.words ?? ""}`,
        adminOnly: !!g.adminOnly,
        poster: m?.poster ?? null,
        length: m ? clock(m.seconds) : null,
      };
    }),
    faqs: faqs.map((f): LibraryFaq => ({
      group: f.group,
      q: pick(f.q, es),
      a: pick(f.a, es),
      see: (f.see ?? []).flatMap((slug) => {
        const hit = findGuide(slug);
        return hit ? [{ slug, title: pick(hit.guide.title, es) }] : [];
      }),
    })),
  };
}
