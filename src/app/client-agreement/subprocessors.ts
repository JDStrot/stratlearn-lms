/** Companies that handle client data for us. Keep this list current; clients get 30 days' notice of additions. */
export const SUBPROCESSORS = [
  { name: "Supabase", purpose: "database, sign-in and file storage", where: "United States [confirm region]" },
  { name: "Vercel", purpose: "website hosting and scheduled jobs", where: "United States" },
  { name: "Stripe", purpose: "card payments for family purchases (we never see full card numbers)", where: "United States" },
  { name: "Resend", purpose: "sending sign-in links, reminders and reports by email", where: "United States" },
  {
    name: "Anthropic (Claude)",
    purpose: "AI help drafting custom courses from client materials, only when a client orders custom content",
    where: "United States",
  },
];
