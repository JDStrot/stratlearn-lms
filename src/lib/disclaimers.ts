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
 * Courses with state or city rules also get STATE_NOTE (add them to STATE_COURSES),
 * and a few get an extra sentence of their own (EXTRA), for example when a state
 * only accepts training from an approved provider.
 */

export type DisclaimerKind = "health" | "mind" | "legal" | "safety" | "money";
type Both = { en: string; es: string };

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
  money: {
    en: "This course shares general money info. It is not financial, tax or legal advice. Rules for taxes, credit and benefits change and can be different where you live. For your own situation, check official sites like irs.gov, or ask a trusted professional or HR.",
    es: "Este curso da información general sobre dinero. No es asesoría financiera, de impuestos ni legal. Las reglas de impuestos, crédito y beneficios cambian y pueden ser diferentes donde vives. Para tu caso, revisa sitios oficiales como irs.gov, o pregunta a un profesional de confianza o a Recursos Humanos.",
  },
};

/** Added after the main fine print for courses built around state or city law. */
export const STATE_NOTE: Both = {
  en: "This course includes state or city rules as we understood them in 2026. These rules change. Before you rely on a deadline, hour count or other detail, check the current rules on your state or city's official website.",
  es: "Este curso incluye reglas estatales o de la ciudad según las entendíamos en 2026. Estas reglas cambian. Antes de confiar en una fecha límite, un número de horas u otro detalle, revisa las reglas actuales en el sitio web oficial de tu estado o ciudad.",
};

const DANGER: Both = {
  en: "If someone is in danger right now, call 911.",
  es: "Si alguien está en peligro ahora mismo, llama al 911.",
};

/** Extra sentences for single courses, shown after the main fine print and STATE_NOTE. */
const EXTRA: Record<string, Both[]> = {
  "mandated-reporter-ny": [
    {
      en: "For license credit, New York needs a course from a provider approved by the State Education Department. This course is not state-approved.",
      es: "Para crédito de licencia, Nueva York exige un curso de un proveedor aprobado por el Departamento de Educación del Estado. Este curso no está aprobado por el estado.",
    },
  ],
  "mandated-reporter-pa": [
    {
      en: "For Act 126 or Act 31 credit, Pennsylvania needs a state-approved provider. This course is not state-approved.",
      es: "Para crédito de la Ley 126 o la Ley 31, Pensilvania exige un proveedor aprobado por el estado. Este curso no está aprobado por el estado.",
    },
  ],
  "mandated-reporter-il": [
    {
      en: "Illinois needs training given or approved by DCFS. This course is not DCFS-approved.",
      es: "Illinois exige una capacitación dada o aprobada por DCFS. Este curso no está aprobado por DCFS.",
    },
  ],
  "harassment-prevention-dc": [
    {
      en: "DC requires this training to be given by an OHR-certified trainer. On its own, this course does not meet that rule.",
      es: "DC exige que esta capacitación la dé un capacitador certificado por la OHR. Por sí solo, este curso no cumple esa regla.",
    },
  ],
  "reasonable-suspicion-dot": [
    {
      en: "DOT requires at least 60 minutes on alcohol and 60 minutes on drugs. Your employer adds the rest and keeps the records.",
      es: "El DOT exige al menos 60 minutos sobre alcohol y 60 minutos sobre drogas. Tu empleador agrega el resto y guarda los registros.",
    },
  ],
  "asbestos-awareness": [
    {
      en: "OSHA requires at least 2 hours of asbestos awareness training. Your employer adds the rest and keeps the records.",
      es: "OSHA exige al menos 2 horas de capacitación sobre asbesto. Tu empleador agrega el resto y guarda los registros.",
    },
  ],
  "hazmat-general-awareness": [
    {
      en: "DOT hazmat training also needs job-specific, safety and security training and a test from your employer.",
      es: "La capacitación de materiales peligrosos del DOT también necesita capacitación específica para tu trabajo, de seguridad y de protección, y un examen de tu empleador.",
    },
  ],
  "responsible-alcohol-service": [
    {
      en: "This course does not give you a state alcohol server permit or card.",
      es: "Este curso no te da un permiso ni una tarjeta estatal para servir alcohol.",
    },
  ],
  "title-ix-employees": [
    {
      en: "Title IX rules have changed several times. Check your school's current policy and ed.gov.",
      es: "Las reglas del Título IX han cambiado varias veces. Revisa la política actual de tu escuela y ed.gov.",
    },
  ],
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
    // Care, child care, food and wellbeing (added with the full library)
    "animal-bites-zoonotic",
    "beauty-tester-hygiene",
    "child-care-medicines-allergies",
    "child-care-safe-sleep",
    "dementia-care-basics",
    "preventing-resident-falls",
    "eating-well-on-shift",
    "moving-more-at-work",
  ],
  mind: [
    "eating-disorder-warning-signs",
    "mental-health-basics",
    "stress-anxiety-coping",
    "burnout-bad-days",
    "sleep-shift-work",
    "grief-and-loss",
    "helping-a-coworker",
    "loneliness-connection",
    "screen-time-balance",
    "caregiving-work-life",
    "team-burnout",
  ],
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
    // Added with the full library
    "harassment-prevention-chicago",
    "harassment-prevention-chicago-supervisors",
    "harassment-prevention-co",
    "harassment-prevention-dc",
    "harassment-prevention-de",
    "harassment-prevention-ma",
    "harassment-prevention-me",
    "harassment-prevention-nj",
    "harassment-prevention-or",
    "harassment-prevention-ri",
    "harassment-prevention-vt",
    "harassment-prevention-wa",
    "respect-boundaries",
    "mandated-reporter",
    "mandated-reporter-yearly",
    "mandated-reporter-ca",
    "mandated-reporter-ct",
    "mandated-reporter-fl",
    "mandated-reporter-il",
    "mandated-reporter-ny",
    "mandated-reporter-oh",
    "mandated-reporter-pa",
    "mandated-reporter-tx",
    "mandated-reporter-childcare",
    "mandated-reporter-eldercare",
    "mandated-reporter-faith",
    "mandated-reporter-healthcare",
    "mandated-reporter-hr",
    "mandated-reporter-supervisors",
    "mandated-reporter-teachers",
    "mandated-reporter-youth",
    "title-ix-employees",
    "hipaa-basics",
    "pharmacy-counter-privacy",
    "human-trafficking-awareness",
    "human-trafficking-hotels-ca",
    "resident-rights-abuse-prevention",
    "employment-law-supervisors",
    "hiring-fairly",
    "documenting-discipline",
    "scheduling-fairly",
    "warehouse-quotas-rights",
    "tips-and-tip-pools",
    "reasonable-suspicion-dot",
    "responsible-alcohol-service",
    "tobacco-vape-lottery-age",
    "cannabis-id-limits",
    "cannabis-product-rules",
    "pseudoephedrine-sales",
    "drug-theft-diversion",
    "snap-wic-checkout",
    "protection-plans-honestly",
    "accessible-rooms-service-animals",
    "room-keys-guest-privacy",
    "fitting-room-privacy",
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
    // Added with the full library
    "silica-lead-awareness",
    "aerial-scissor-lifts",
    "banquet-setup-teardown",
    "bed-bugs-spot-report",
    "behind-the-bar-safety",
    "big-sale-crowds",
    "bloodborne-pathogens-yearly",
    "box-cutter-safety",
    "cargo-loading-securing",
    "catering-event-food-safety",
    "chainsaw-safety-basics",
    "child-care-safe-spaces-emergencies",
    "child-care-transporting-children",
    "cold-stress",
    "compressed-gas-cylinders",
    "confined-spaces",
    "conveyor-safety",
    "cooling-reheating-hot-holding",
    "cutting-mixing-stations",
    "damaged-leaking-packages",
    "deli-bakery-equipment",
    "dish-room-safety",
    "dog-bites-field-safety",
    "drive-thru-safety",
    "driver-vehicle-safety",
    "entering-guest-rooms",
    "equipment-around-shoppers",
    "espresso-hot-drink-safety",
    "falling-stock-top-shelves",
    "fire-safety-yearly",
    "food-truck-safety",
    "forklift-battery-charging",
    "forklift-yearly",
    "fryer-hot-oil-safety",
    "gas-station-fuel-safety",
    "grocery-food-safety",
    "hazard-communication-yearly",
    "hazmat-general-awareness",
    "hearing-conservation-yearly",
    "hot-work-welding",
    "hotel-laundry-safety",
    "housekeeping-clear-exits",
    "housekeeping-injury-prevention",
    "iipp-california",
    "keeping-pests-out",
    "last-mile-delivery-safety",
    "lift-evaluator-kit",
    "lithium-battery-safety",
    "loading-dock-safety",
    "lockout-tagout-yearly",
    "machine-guarding",
    "mower-trimmer-safety",
    "organized-retail-theft",
    "pallet-jacks-carts",
    "pallet-racking-safety",
    "panic-buttons-guest-harassment",
    "pesticide-label-basics",
    "respiratory-protection-yearly",
    "robbery-response",
    "safe-patient-handling",
    "safe-supervision-students",
    "scaffold-safety",
    "serving-floor-safety",
    "sharps-needlestick-safety",
    "store-animal-handling",
    "struck-by-caught-in",
    "takeout-delivery-orders",
    "ticks-bugs-plants",
    "trenching-excavation",
    "unloading-trailers-containers",
    "valet-bell-desk-safety",
    "walk-in-coolers-freezers",
    "wildfire-smoke",
    "working-around-forklifts",
  ],
  money: ["money-basics", "money-stress", "side-hustles-taxes", "renting-credit-scams", "using-your-benefits"],
};

/** Courses built around state or city law: they also show STATE_NOTE. */
const STATE_COURSES = new Set([
  "harassment-prevention-ca",
  "harassment-prevention-ca-supervisors",
  "harassment-prevention-ny",
  "harassment-prevention-nyc",
  "harassment-prevention-il",
  "harassment-prevention-il-restaurants",
  "harassment-prevention-ct",
  "harassment-prevention-chicago",
  "harassment-prevention-chicago-supervisors",
  "harassment-prevention-co",
  "harassment-prevention-dc",
  "harassment-prevention-de",
  "harassment-prevention-ma",
  "harassment-prevention-me",
  "harassment-prevention-nj",
  "harassment-prevention-or",
  "harassment-prevention-ri",
  "harassment-prevention-vt",
  "harassment-prevention-wa",
  "workplace-violence-ca",
  "workplace-violence-ny-retail",
  "workplace-violence-healthcare",
  "mandated-reporter-ca",
  "mandated-reporter-ct",
  "mandated-reporter-fl",
  "mandated-reporter-il",
  "mandated-reporter-ny",
  "mandated-reporter-oh",
  "mandated-reporter-pa",
  "mandated-reporter-tx",
  "iipp-california",
  "human-trafficking-hotels-ca",
  "wildfire-smoke",
  "warehouse-quotas-rights",
  "tips-and-tip-pools",
  "cannabis-id-limits",
  "cannabis-product-rules",
]);

const BY_SLUG: Record<string, DisclaimerKind> = Object.fromEntries(
  (Object.keys(KINDS) as DisclaimerKind[]).flatMap((k) => KINDS[k].map((slug) => [slug, k])),
);

export const disclaimerKind = (slug: string): DisclaimerKind | null => BY_SLUG[slug] ?? null;

/** Every sentence of a course's fine print, in both languages, or null when the course has none. */
export function disclaimerBoth(slug: string): Both | null {
  const k = disclaimerKind(slug);
  if (!k) return null;
  const parts: Both[] = [DISCLAIMER_TEXT[k]];
  if (STATE_COURSES.has(slug)) parts.push(STATE_NOTE);
  parts.push(...(EXTRA[slug] ?? []));
  if (slug.startsWith("mandated-reporter") || slug.startsWith("human-trafficking")) parts.push(DANGER);
  return { en: parts.map((p) => p.en).join(" "), es: parts.map((p) => p.es).join(" ") };
}

/** The fine print for a course in a language, or null when the course has none. */
export function disclaimerFor(slug: string, lang: "en" | "es"): string | null {
  return disclaimerBoth(slug)?.[lang] ?? null;
}
