/**
 * State and city training laws that match courses in the library.
 * Used by Team settings > State rules to suggest what each location needs.
 * Plain guidance, not legal advice: notes say when a rule applies.
 */
export type StateRule = { slug: string; note: string; city?: string };

export const STATE_RULES: Record<string, StateRule[]> = {
  CA: [
    { slug: "harassment-prevention-ca", note: "Employers with 5+ workers: everyone, within 6 months of hire, then every 2 years" },
    { slug: "harassment-prevention-ca-supervisors", note: "Supervisors: 2 hours, within 6 months of becoming one, then every 2 years" },
    { slug: "workplace-violence-ca", note: "SB 553: most workplaces, when the plan starts, then every year" },
    { slug: "iipp-california", note: "Every employer needs an Injury and Illness Prevention Program; train new hires and when jobs change" },
    { slug: "human-trafficking-hotels-ca", note: "Hotels and motels: workers who may meet victims, 20 minutes, then every 2 years" },
    { slug: "wildfire-smoke", note: "Outdoor workers when the air quality index for PM2.5 is 151 or higher" },
    { slug: "mandated-reporter-ca", note: "Mandated reporters (schools yearly, child care every 2 years)" },
  ],
  NY: [
    { slug: "harassment-prevention-ny", note: "All employers: every year" },
    { slug: "harassment-prevention-nyc", note: "New York City, 15+ workers: every year", city: "new york" },
    { slug: "workplace-violence-ny-retail", note: "Retail stores with 10+ workers (Retail Worker Safety Act)" },
    { slug: "mandated-reporter-ny", note: "Mandated reporters. Licensees need a state-approved provider for credit; this course is not one" },
  ],
  IL: [
    { slug: "harassment-prevention-il", note: "All employers: every year" },
    { slug: "harassment-prevention-il-restaurants", note: "Restaurants and bars: use this instead of the general Illinois course" },
    { slug: "harassment-prevention-chicago", note: "Chicago: everyone, every year (1 hour harassment + 1 hour bystander)", city: "chicago" },
    { slug: "harassment-prevention-chicago-supervisors", note: "Chicago supervisors: every year (2 hours harassment + 1 hour bystander)", city: "chicago" },
    { slug: "mandated-reporter-il", note: "Mandated reporters. Illinois needs DCFS-given or approved training; this course is not approved" },
  ],
  CT: [
    { slug: "harassment-prevention-ct", note: "Employers with 3+ workers: within 6 months of hire" },
    { slug: "mandated-reporter-ct", note: "Mandated reporters (school staff refresh every 3 years)" },
  ],
  DE: [{ slug: "harassment-prevention-de", note: "Employers with 50+ workers: within 1 year of hire, then every 2 years" }],
  ME: [{ slug: "harassment-prevention-me", note: "Employers with 15+ workers: within 1 year of hire" }],
  DC: [{ slug: "harassment-prevention-dc", note: "Tipped workers: every 2 years, from an OHR-certified trainer (this course alone does not count)" }],
  WA: [
    { slug: "harassment-prevention-wa", note: "Janitorial, security, hotel, retail and property services workers who work alone: check current rule" },
    { slug: "wildfire-smoke", note: "Outdoor workers during wildfire smoke: check current rule" },
  ],
  OR: [
    { slug: "harassment-prevention-or", note: "A written policy is required; training is encouraged" },
    { slug: "wildfire-smoke", note: "Outdoor workers during wildfire smoke: check current rule" },
  ],
  MA: [{ slug: "harassment-prevention-ma", note: "Training is encouraged, not required" }],
  VT: [{ slug: "harassment-prevention-vt", note: "Training is encouraged, not required" }],
  RI: [{ slug: "harassment-prevention-ri", note: "Training is encouraged, not required" }],
  CO: [{ slug: "harassment-prevention-co", note: "Training is expected to defend a claim (POWR Act)" }],
  NJ: [{ slug: "harassment-prevention-nj", note: "Training is recommended for private employers" }],
  OH: [{ slug: "mandated-reporter-oh", note: "Mandated reporters" }],
  PA: [{ slug: "mandated-reporter-pa", note: "Mandated reporters. Act 126/31 credit needs a state-approved provider; this course is not one" }],
  TX: [{ slug: "mandated-reporter-tx", note: "Mandated reporters" }],
  FL: [{ slug: "mandated-reporter-fl", note: "Mandated reporters (everyone in Florida must report)" }],
};

export const US_STATES =
  "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");

/** Rules for a location (city rules only when the city matches). */
export function rulesFor(state: string | null, city: string | null): StateRule[] {
  if (!state) return [];
  const c = (city ?? "").trim().toLowerCase();
  return (STATE_RULES[state] ?? []).filter((r) => !r.city || r.city === c);
}
