/**
 * Fine print for courses with health, legal or safety content.
 *
 * Shown in three places, in the learner's language:
 *  - the course's own start screen (added by the course hook, src/lib/course-hook.ts),
 *  - the app's finish screen after the course (src/app/play/[slug]/player.tsx),
 *  - the certificate check page (src/app/verify/[code]/page.tsx).
 *
 * To give a new course fine print, add its slug to the right list below.
 * Courses not listed (soft skills, leadership, customer service, cyber) show none.
 */

export type DisclaimerKind = "health" | "mind" | "legal" | "safety";

export const DISCLAIMER_TEXT: Record<DisclaimerKind, { en: string; es: string }> = {
  health: {
    en: "This course shares general health and safety info. It is not medical advice. For questions about your health or a client's health, talk to a doctor or other health professional. In an emergency, call 911.",
    es: "Este curso da información general de salud y seguridad. No es consejo médico. Si tienes preguntas sobre tu salud o la de un cliente, habla con un médico u otro profesional de la salud. En una emergencia, llama al 911.",
  },
  mind: {
    en: "This course shares general info. It is not medical or mental health care. If you need support, talk to a doctor or counselor, or use your EAP if you have one. In a crisis, call or text 988. In an emergency, call 911.",
    es: "Este curso da información general. No es atención médica ni de salud mental. Si necesitas apoyo, habla con un médico o consejero, o usa tu EAP (programa de ayuda al empleado) si tienes uno. En una crisis, llama o manda un texto al 988 (oprime 2 para español). En una emergencia, llama al 911.",
  },
  legal: {
    en: "This course shares general info. It is not legal advice. Laws are different in each state and city, and they change. Follow your employer's policy. For official answers, check your state's website or ask HR.",
    es: "Este curso da información general. No es asesoría legal. Las leyes son diferentes en cada estado y ciudad, y cambian con el tiempo. Sigue la política de tu empleador. Para respuestas oficiales, revisa el sitio web de tu estado o pregunta a Recursos Humanos.",
  },
  safety: {
    en: "This course covers safety basics. It does not replace your workplace's safety rules, hands-on training or the maker's instructions. Rules can be different in each state. For official rules, see osha.gov. In an emergency, call 911.",
    es: "Este curso cubre lo básico de seguridad. No reemplaza las reglas de seguridad de tu trabajo, la práctica en persona ni las instrucciones del fabricante. Las reglas pueden ser diferentes en cada estado. Para las reglas oficiales, visita osha.gov. En una emergencia, llama al 911.",
  },
};

export const FINE_PRINT_LABEL = { en: "Fine print", es: "Letra pequeña" };

const KINDS: Record<DisclaimerKind, string[]> = {
  health: [
    // Fitness: anatomy path, client health, emergencies
    "anatomy-basics-trainers",
    "lower-body-anatomy",
    "upper-body-anatomy",
    "core-and-spine",
    "joints-and-movement",
    "posture-muscle-balance",
    "heart-lungs-exercise",
    "overtraining-rhabdo",
    "concussion-head-injury",
    "pregnant-postpartum-clients",
    "training-older-adults",
    "screening-new-clients",
    "coaching-beginners-disabilities",
    "preventing-client-injuries",
    "fitness-emergency-response",
    "scope-of-practice-fitness",
    "body-positive-gym",
    "first-aid-cpr",
    "drugs-alcohol-fentanyl",
  ],
  mind: ["eating-disorder-warning-signs", "mental-health-basics", "stress-anxiety-coping", "burnout-bad-days"],
  legal: [
    "harassment-prevention",
    "harassment-prevention-ca",
    "harassment-prevention-ca-supervisors",
    "harassment-prevention-ny",
    "harassment-prevention-nyc",
    "harassment-prevention-il",
    "harassment-prevention-il-restaurants",
    "harassment-prevention-ct",
    "harassment-prevention-refresher",
    "digital-harassment-remote",
    "workplace-bullying",
    "retaliation-speaking-up",
    "reasonable-accommodations",
    "religion-at-work",
    "code-of-conduct",
    "data-privacy",
    "wage-hour-basics",
    "osha-rights",
    "alcohol-id-checks",
    "social-media-trainers",
    "music-licensing-fitness",
    "membership-sales-no-pressure",
    "gym-cancellations-freezes",
    "billing-disputes-refunds",
    "locker-room-privacy",
  ],
  safety: [
    "workplace-violence",
    "workplace-violence-ca",
    "workplace-violence-ny-retail",
    "workplace-violence-healthcare",
    "hazard-communication",
    "emergency-action-plans",
    "fire-safety",
    "slips-trips-falls",
    "safe-lifting-ergonomics",
    "ppe",
    "bloodborne-pathogens",
    "electrical-safety",
    "lockout-tagout",
    "heat-illness-prevention",
    "ladder-safety",
    "hearing-conservation",
    "respiratory-protection",
    "fall-protection",
    "forklift-safety",
    "spill-response",
    "hand-power-tools",
    "office-ergonomics",
    "severe-weather",
    "working-alone",
    "active-shooter",
    "infection-prevention",
    "asbestos-awareness",
    "silica-lead",
    "gym-equipment-floor-safety",
    "equipment-checks-repair-reports",
    "pool-hot-tub-sauna-safety",
    "opening-closing-alone",
    "gym-cleaning-sanitation",
    "kids-club-child-watch",
    "food-safety-allergens",
    "food-handler-hygiene",
    "food-allergy-orders",
    "kitchen-knife-burn-safety",
    "cleaning-chemical-safety",
    "security-theft-awareness",
    "safety-huddle",
    "injury-report",
  ],
};

const BY_SLUG: Record<string, DisclaimerKind> = Object.fromEntries(
  (Object.keys(KINDS) as DisclaimerKind[]).flatMap((k) => KINDS[k].map((slug) => [slug, k])),
);

export const disclaimerKind = (slug: string): DisclaimerKind | null => BY_SLUG[slug] ?? null;

/** The fine print for a course in a language, or null when the course has none. */
export function disclaimerFor(slug: string, lang: "en" | "es"): string | null {
  const k = disclaimerKind(slug);
  return k ? DISCLAIMER_TEXT[k][lang] : null;
}
