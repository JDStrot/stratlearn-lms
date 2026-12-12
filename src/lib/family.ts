import "server-only";
import { supabaseAdmin } from "./supabase/admin";
import { randomPin, usernameCandidates } from "./staff";
import { sendEmail } from "./email";
import { SITE } from "./trainer";

/**
 * Family accounts: SAT and ACT prep bought by a parent for their student.
 *
 *   /family/buy      order form (parent + student details, consent) -> Stripe Checkout
 *   /api/stripe/webhook and /family/done   fulfil the paid order (whichever comes first)
 *   /family          the parent's page: progress, sign-in help, renew, export, delete
 *
 * A Family team is a normal team (organizations row) marked account_type
 * "family", so learners, courses, completions and certificates all work as
 * usual. The under-18 rules hang off that flag (see isFamilyTeam).
 */

export const FAMILY_PACK = "test-prep-sat-act";
export type Product = "sat" | "act" | "both";
export type Test = "sat" | "act";

export const PRODUCTS: Record<Product, { name: string; short: string; cents: number }> = {
  sat: { name: "STRATLEARN SAT Prep", short: "SAT", cents: 14900 },
  act: { name: "STRATLEARN ACT Prep", short: "ACT", cents: 14900 },
  both: { name: "STRATLEARN SAT + ACT Prep", short: "SAT + ACT", cents: 24900 },
};
/** Adding the second test to a student who already has the first: both come to $249. */
export const ADD_ON_CENTS = 10000;
export const ACCESS_DAYS = 365;
export const MIN_AGE = 13;
/** Terms + Privacy version the parent agrees to. Change it when those pages change. */
export const POLICY_VERSION = "2026-12-06 draft";

/** Jesse (2026-12-05): 10% of proceeds from every family purchase goes to this charity. */
export const CHARITY = { name: "Students Without Limits", url: "https://studentswithoutlimits.org", percent: 10 };
/** The charity's share of one payment, in cents (refunded orders give nothing). */
export const charityCents = (paidCents: number) => Math.round((paidCents * CHARITY.percent) / 100);

/**
 * Jesse (2026-12-08): Shannon Schwarz runs sales of the test prep program and
 * earns 50% of every family sale made through the order page from this date,
 * figured after the charity's 10%. Paid out by hand; shown in Owner > Family sales.
 */
export const SELLER = { name: "Shannon Schwarz", percent: 50, from: "2026-12-08" };
export const sellerCents = (paidCents: number) => Math.round(((paidCents - charityCents(paidCents)) * SELLER.percent) / 100);

export const money = (cents: number) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;
export const isProduct = (v: unknown): v is Product => v === "sat" || v === "act" || v === "both";
export const testsOf = (p: Product): Test[] => (p === "both" ? ["sat", "act"] : [p]);

/** Courses that only fit one test. Everything else (math, grammar, reading, strategy) is in both paths. */
const SAT_ONLY = new Set(["prep-how-sat-works", "prep-desmos-power-moves", "prep-sat-practice-test-1", "prep-sat-practice-test-2", "prep-sat-practice-test-3", "prep-sat-practice-test-4"]);
const ACT_ONLY = new Set(["prep-how-act-works", "prep-act-practice-test-1", "prep-act-practice-test-2", "prep-act-practice-test-3", "prep-act-practice-test-4"]);
/** Order on the student's home screen. */
const PATH_ORDER = ["start-here", "math", "act-math-extras", "grammar", "reading", "act-science", "act-essay", "test-strategy", "practice-tests"];

export function testOfCourse(slug: string, path: string): Test | "both" {
  if (SAT_ONLY.has(slug)) return "sat";
  if (ACT_ONLY.has(slug) || path.startsWith("act-")) return "act";
  return "both";
}

/** Ages are worked out from birth year only. A student turning 13 this year counts (the parent confirms 13+). */
export function ageFromBirthYear(year: number, now = new Date()) {
  return now.getUTCFullYear() - year;
}

/** True for a Family team: the under-18 rules apply to everyone on it. Works before the database update too. */
export async function isFamilyTeam(orgId: string | null | undefined): Promise<boolean> {
  if (!orgId) return false;
  const { data } = await supabaseAdmin().from("organizations").select("*").eq("id", orgId).maybeSingle();
  return (data as { account_type?: string } | null)?.account_type === "family";
}

// ---------------------------------------------------------------------------
// Access dates
// ---------------------------------------------------------------------------

type OrderLite = { product: Product; paid_at: string | null; created_at: string; status: string };

/**
 * When each test's access ends, from all paid (not refunded) orders. Buying
 * again before the end adds a year on top, so renewing early never loses days.
 */
export function accessEnds(orders: OrderLite[]): Partial<Record<Test, Date>> {
  const ends: Partial<Record<Test, Date>> = {};
  const paid = orders
    .filter((o) => o.status === "fulfilled" || o.status === "fulfilling")
    .sort((a, b) => (a.paid_at ?? a.created_at).localeCompare(b.paid_at ?? b.created_at));
  for (const o of paid) {
    const at = new Date(o.paid_at ?? o.created_at).getTime();
    for (const t of testsOf(o.product)) {
      const start = Math.max(at, ends[t]?.getTime() ?? 0);
      ends[t] = new Date(start + ACCESS_DAYS * 86_400_000);
    }
  }
  return ends;
}

export async function studentAccess(learnerId: string) {
  const { data } = await supabaseAdmin()
    .from("family_orders")
    .select("product, paid_at, created_at, status")
    .eq("learner_id", learnerId);
  return accessEnds((data ?? []) as OrderLite[]);
}

/** What a parent pays for this product, given what the student already has. */
export function priceFor(product: Product, ends: Partial<Record<Test, Date>> = {}, now = new Date()): number {
  const active = (t: Test) => (ends[t]?.getTime() ?? 0) > now.getTime();
  if (product === "sat" && active("act") && !active("sat")) return ADD_ON_CENTS;
  if (product === "act" && active("sat") && !active("act")) return ADD_ON_CENTS;
  return PRODUCTS[product].cents;
}

/**
 * Makes the student's assignments match what has been paid for: every course
 * in a paid path, ending when that path ends. Courses in both paths end with
 * the later one. Refunded paths end now. Completions and certificates are
 * never touched.
 */
export async function syncStudentAccess(learnerId: string, orgId: string) {
  const db = supabaseAdmin();
  const ends = await studentAccess(learnerId);
  const { data: pack } = await db.from("packs").select("id").eq("slug", FAMILY_PACK).maybeSingle();
  if (!pack) throw new Error(`Pack ${FAMILY_PACK} not found`);
  await db.from("org_packs").upsert({ org_id: orgId, pack_id: pack.id }, { onConflict: "org_id,pack_id", ignoreDuplicates: true });

  const { data: links } = await db
    .from("pack_courses")
    .select("course_id, path, position, courses!inner(slug, is_published)")
    .eq("pack_id", pack.id);
  type Link = { course_id: string; path: string; position: number; courses: { slug: string; is_published: boolean } };
  const rank = (p: string) => (PATH_ORDER.indexOf(p) + 1 || 99);
  const sorted = ((links ?? []) as unknown as Link[]).sort((a, b) => rank(a.path) - rank(b.path) || a.position - b.position);

  const want = new Map<string, { path: string; expires: string }>();
  for (const l of sorted) {
    if (want.has(l.course_id) || !l.courses?.is_published) continue;
    const t = testOfCourse(l.courses.slug, l.path);
    const end = t === "both" ? [ends.sat, ends.act].filter(Boolean).sort((a, b) => b!.getTime() - a!.getTime())[0] : ends[t];
    if (end) want.set(l.course_id, { path: l.path, expires: end.toISOString() });
  }

  const { data: existing } = await db
    .from("assignments")
    .select("id, course_id, expires_at")
    .eq("learner_id", learnerId)
    .eq("pack_id", pack.id);
  const now = new Date().toISOString();
  for (const a of existing ?? []) {
    const w = want.get(a.course_id);
    if (w) {
      if (a.expires_at !== w.expires) await db.from("assignments").update({ expires_at: w.expires }).eq("id", a.id);
      want.delete(a.course_id);
    } else if (!a.expires_at || a.expires_at > now) {
      await db.from("assignments").update({ expires_at: now }).eq("id", a.id);
    }
  }
  if (want.size) {
    const { error } = await db.from("assignments").insert(
      [...want].map(([course_id, w]) => ({
        org_id: orgId,
        course_id,
        learner_id: learnerId,
        pack_id: pack.id,
        pack_path: w.path,
        expires_at: w.expires,
        due_at: null,
      })),
    );
    if (error) throw new Error(`assign test prep: ${error.message}`);
  }
  return ends;
}

/**
 * Daily job: re-runs syncStudentAccess for every Family student, so courses
 * added to the pack later (such as SAT and ACT Practice Tests 3 and 4,
 * 2026-12-10) reach students who already paid. Safe to repeat: it only adds
 * missing assignments and fixes end dates.
 */
export async function syncAllFamilyStudents() {
  const db = supabaseAdmin();
  const { data: families } = await db.from("family_accounts").select("org_id");
  let students = 0;
  for (const fam of families ?? []) {
    const { data: kids } = await db.from("learners").select("id").eq("org_id", fam.org_id);
    for (const kid of kids ?? []) {
      await syncStudentAccess(kid.id, fam.org_id);
      students++;
    }
  }
  return students;
}

// ---------------------------------------------------------------------------
// Fulfilment
// ---------------------------------------------------------------------------

export type FamilyOrder = {
  id: string;
  starter_pin?: string | null;
  created_at: string;
  status: string;
  product: Product;
  amount_cents: number;
  parent_email: string;
  parent_name: string | null;
  student_first: string | null;
  student_last: string | null;
  student_email: string | null;
  student_birth_year: number | null;
  org_id: string | null;
  learner_id: string | null;
  stripe_session_id: string | null;
  paid_at: string | null;
  fulfilled_at: string | null;
};

/** The Family team for this parent email, made the first time they buy. */
async function familyTeamFor(order: FamilyOrder): Promise<string> {
  const db = supabaseAdmin();
  if (order.org_id) return order.org_id;
  const email = order.parent_email.toLowerCase();
  const { data: found } = await db.from("family_accounts").select("org_id").eq("parent_email", email).maybeSingle();
  if (found) return found.org_id;

  const last = (order.parent_name ?? "").trim().split(/\s+/).pop();
  const name = last ? `${last} Family` : "Family";
  let orgId: string | null = null;
  for (let i = 0; i < 8 && !orgId; i++) {
    const code = `FAM${Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("")}`;
    const { data, error } = await db
      .from("organizations")
      .insert({
        name,
        join_code: code,
        plan: "family",
        account_type: "family",
        seat_limit: null,
        notes: `Family account (test prep). Parent: ${order.parent_name ?? ""} <${email}>`,
        // Students sign in with a link, QR, PIN or Face ID. No shared tablets, Google/Apple or texts.
        login_settings: { pin: true, qr: true, email_password: true, email_link: true, google: false, apple: false, passkey: true, tablet: false, sms: false },
      })
      .select("id")
      .single();
    if (data) orgId = data.id;
    else if (error?.code !== "23505") throw new Error(`family team: ${error?.message}`);
  }
  if (!orgId) throw new Error("family team: no free team code");

  // The parent's sign-in account for /family (email link, no password).
  const parentUserId = await authUserFor(email);
  const { error } = await db
    .from("family_accounts")
    .insert({ org_id: orgId, parent_user_id: parentUserId, parent_email: email, parent_name: order.parent_name });
  if (error?.code === "23505") {
    // Two orders from the same parent at the same moment: use the team the other one made.
    await db.from("organizations").delete().eq("id", orgId);
    const { data: again } = await db.from("family_accounts").select("org_id").eq("parent_email", email).single();
    return again!.org_id;
  }
  if (error) throw new Error(`family account: ${error.message}`);
  return orgId;
}

/** Finds or makes a Supabase Auth user for an email (no password; they sign in with emailed links). */
async function authUserFor(email: string): Promise<string | null> {
  const db = supabaseAdmin();
  const { data, error } = await db.auth.admin.createUser({ email, email_confirm: true });
  if (data?.user) return data.user.id;
  if (error && !/already|exists|registered/i.test(error.message)) {
    console.error("family parent account", error.message);
    return null;
  }
  for (let page = 1; page <= 20; page++) {
    const { data: list } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    const hit = list?.users.find((u) => u.email?.toLowerCase() === email);
    if (hit) return hit.id;
    if (!list || list.users.length < 1000) break;
  }
  return null;
}

async function createStudent(order: FamilyOrder, orgId: string): Promise<string> {
  const db = supabaseAdmin();
  const display = [order.student_first, order.student_last].filter(Boolean).join(" ").trim() || "Student";
  const { data: taken } = await db.from("learners").select("username").eq("org_id", orgId);
  const used = new Set((taken ?? []).map((r) => r.username.toLowerCase()));
  const base = usernameCandidates(display)[0];
  let username = base;
  for (let n = 2; used.has(username); n++) username = `${base}${n}`;
  const age = order.student_birth_year ? ageFromBirthYear(order.student_birth_year) : null;
  const email = order.student_email && order.student_email.toLowerCase() !== order.parent_email.toLowerCase() ? order.student_email.toLowerCase() : null;
  const { data, error } = await db
    .from("learners")
    .insert({
      org_id: orgId,
      display_name: display,
      username,
      email,
      preferred_language: "en",
      birth_year: order.student_birth_year,
      is_minor: age === null ? true : age < 18,
      start_date: new Date().toISOString().slice(0, 10),
    })
    .select("id")
    .single();
  if (error || !data) throw new Error(`student: ${error?.message}`);
  return data.id;
}

export type FulfilResult =
  | { state: "done"; orgId: string; learnerId: string; pin?: string }
  | { state: "busy" }
  | { state: "gone" };

/**
 * Turns a paid order into access. Safe to call many times and from both the
 * webhook and the thank-you page: only one call does the work.
 */
export async function fulfilOrder(orderId: string, paymentIntent: string | null): Promise<FulfilResult> {
  const db = supabaseAdmin();
  const { data: row } = await db.from("family_orders").select("*").eq("id", orderId).maybeSingle();
  let order = row as FamilyOrder | null;
  if (!order) return { state: "gone" };
  if (order.status === "fulfilled") return { state: "done", orgId: order.org_id!, learnerId: order.learner_id! };
  if (order.status === "refunded" || order.status === "canceled") return { state: "gone" };
  if (order.status === "fulfilling" && order.paid_at && Date.now() - new Date(order.paid_at).getTime() < 120_000) return { state: "busy" };
  if (order.status === "pending") {
    const { data: claimed } = await db
      .from("family_orders")
      .update({ status: "fulfilling", paid_at: new Date().toISOString(), stripe_payment_intent: paymentIntent })
      .eq("id", orderId)
      .eq("status", "pending")
      .select("*")
      .maybeSingle();
    if (!claimed) return { state: "busy" };
    order = claimed as FamilyOrder;
  }

  const orgId = await familyTeamFor(order);
  if (order.org_id !== orgId) await db.from("family_orders").update({ org_id: orgId }).eq("id", orderId);
  const isNewStudent = !order.learner_id;
  const learnerId = order.learner_id ?? (await createStudent(order, orgId));
  if (isNewStudent) await db.from("family_orders").update({ learner_id: learnerId }).eq("id", orderId);

  const ends = await syncStudentAccess(learnerId, orgId);
  // A new student's PIN is made here, so it can be emailed to the parent once (it is stored only as a hash).
  let pin: string | undefined;
  if (order.student_first) {
    pin = randomPin(4);
    await db.rpc("set_learner_pin", { p_learner_id: learnerId, p_pin: pin });
    // Kept for 24 hours so the thank-you page can show it even when the webhook got here first.
    // Separate update: before the 2026-12-06 migration this column doesn't exist, and that's fine.
    await db.from("family_orders").update({ starter_pin: pin }).eq("id", orderId);
  }
  await db.from("family_orders").update({ status: "fulfilled", fulfilled_at: new Date().toISOString() }).eq("id", orderId);
  await db.from("admin_events").insert({ org_id: orgId, action: "family.order", details: { order: orderId, product: order.product, amount_cents: order.amount_cents } });

  try {
    await sendOrderEmails({ ...order, org_id: orgId, learner_id: learnerId }, ends, pin);
  } catch (e) {
    console.error("family order emails", e);
  }
  return { state: "done", orgId, learnerId, pin };
}

/** How long the first PIN stays on the thank-you page and in "Email these to me". */
export const STARTER_PIN_HOURS = 24;
export function starterPin(order: FamilyOrder): string | null {
  const at = new Date(order.paid_at ?? order.created_at).getTime();
  return order.starter_pin && Date.now() - at < STARTER_PIN_HOURS * 3_600_000 ? order.starter_pin : null;
}

/** A refund in Stripe ends the access that order paid for (records stay). */
export async function refundOrder(paymentIntent: string) {
  const db = supabaseAdmin();
  const { data: orders } = await db
    .from("family_orders")
    .update({ status: "refunded", refunded_at: new Date().toISOString() })
    .eq("stripe_payment_intent", paymentIntent)
    .in("status", ["fulfilled", "fulfilling"])
    .select("id, learner_id, org_id");
  for (const o of orders ?? []) if (o.learner_id && o.org_id) await syncStudentAccess(o.learner_id, o.org_id);
}

// ---------------------------------------------------------------------------
// Emails (receipts and sign-in help to the parent; sign-in only to the student)
// ---------------------------------------------------------------------------

const day = (d: Date | undefined) => (d ? d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/Los_Angeles" }) : "");

async function sendOrderEmails(order: FamilyOrder, ends: Partial<Record<Test, Date>>, pin?: string) {
  const db = supabaseAdmin();
  const [{ data: student }, { data: org }] = await Promise.all([
    db.from("learners").select("display_name, username, email, qr_token").eq("id", order.learner_id!).single(),
    db.from("organizations").select("join_code").eq("id", order.org_id!).single(),
  ]);
  if (!student || !org) return;
  const first = student.display_name.split(/\s+/)[0];
  const parentFirst = (order.parent_name ?? "").trim().split(/\s+/)[0];
  const access = testsOf(order.product).map((t) => `${t.toUpperCase()} prep: until ${day(ends[t])}`).join("\n");
  const link = `${SITE}/q/${student.qr_token}`;

  const comp = order.amount_cents === 0;
  const lines = comp
    ? [
        `Hi${parentFirst ? ` ${parentFirst}` : ""},`,
        "",
        `Welcome! ${first}'s ${PRODUCTS[order.product].short} prep is ready, courtesy of STRATLEARN (no charge).`,
        "",
        `${PRODUCTS[order.product].name} for ${student.display_name}`,
        access,
        "",
      ]
    : [
        `Hi${parentFirst ? ` ${parentFirst}` : ""},`,
        "",
        `Thank you! ${first}'s ${PRODUCTS[order.product].short} prep is ready.`,
        "",
        "RECEIPT",
        `${PRODUCTS[order.product].name} for ${student.display_name}`,
        `Paid: ${money(order.amount_cents)} (one-time purchase, not a membership; no recurring fees; all sales final)`,
        `Order: ${order.id.slice(0, 8).toUpperCase()}`,
        access,
        `${CHARITY.percent}% of proceeds (${money(charityCents(order.amount_cents))} from this order) goes to ${CHARITY.name} (${CHARITY.url}).`,
        "",
      ];
  if (pin) {
    lines.push(
      `HOW ${first.toUpperCase()} SIGNS IN`,
      `1. Easiest: open this link on ${first}'s phone or computer. It signs them in and keeps them signed in:`,
      `   ${link}`,
      `2. Or go to ${SITE} and enter:`,
      `   Team code: ${org.join_code}`,
      `   Name: ${student.username}`,
      `   PIN: ${pin}`,
    );
    if (student.email) lines.push(`3. Or tap "Email me a link" and enter ${student.email}. We also sent ${first} a welcome email.`);
    lines.push("", "Please keep the link and PIN private. You can make a new PIN any time on your family page.", "");
  }
  lines.push(
    "SEE PROGRESS",
    `Courses finished and practice test scores: ${SITE}/family`,
    `(Sign in with this email address. We'll send you a link, no password.)`,
    "",
    comp
      ? `As ${first}'s parent or guardian, by using STRATLEARN you agree to our Terms (${SITE}/terms) and Privacy Policy (${SITE}/privacy). You can download or delete ${first}'s data any time on your family page.`
      : `As ${first}'s parent or guardian, you agreed to our Terms (${SITE}/terms) and Privacy Policy (${SITE}/privacy). You can download or delete ${first}'s data any time on your family page.`,
    "",
    "Questions? Just reply to this email.",
    "",
    "STRATLEARN",
  );
  await sendEmail({ to: [order.parent_email], subject: `${first}'s ${PRODUCTS[order.product].short} prep is ready`, text: lines.join("\n") });

  if (pin && student.email) {
    await sendEmail({
      to: [student.email],
      subject: `Your ${PRODUCTS[order.product].short} prep is ready`,
      text: [
        `Hi ${first},`,
        "",
        `${parentFirst || "Your parent"} set up STRATLEARN ${PRODUCTS[order.product].short} prep for you.`,
        "",
        `Tap to start (it keeps you signed in): ${link}`,
        "",
        `Next time, go to ${SITE}, tap "Email me a link" and enter this email.`,
        "",
        "Good luck. You've got this.",
        "STRATLEARN",
      ].join("\n"),
    });
  }
}

/**
 * "Email these to me" on the thank-you page: the student's sign-in link, team
 * code, name and (for the first 24 hours) PIN, sent to the parent only.
 */
export async function emailSignInDetails(order: FamilyOrder): Promise<"sent" | "not_set_up" | "failed"> {
  const db = supabaseAdmin();
  const [{ data: student }, { data: org }] = await Promise.all([
    db.from("learners").select("display_name, username, email, qr_token").eq("id", order.learner_id ?? "").maybeSingle(),
    db.from("organizations").select("join_code").eq("id", order.org_id ?? "").maybeSingle(),
  ]);
  if (!student || !org) return "failed";
  const first = student.display_name.split(/\s+/)[0];
  const pin = starterPin(order);
  const text = [
    `HOW ${first.toUpperCase()} SIGNS IN`,
    "",
    `1. Easiest: open this link on ${first}'s phone or computer. It signs them in and keeps them signed in:`,
    `   ${SITE}/q/${student.qr_token}`,
    `2. Or go to ${SITE} and enter:`,
    `   Team code: ${org.join_code}`,
    `   Name: ${student.username}`,
    pin ? `   PIN: ${pin}` : "   PIN: the one in your receipt email, or make a new one on your family page.",
    "",
    "Please keep the link and PIN private. You can make a new PIN any time on your family page:",
    `${SITE}/family`,
    "",
    "STRATLEARN",
  ].join("\n");
  return sendEmail({ to: [order.parent_email], subject: `How ${first} signs in to STRATLEARN`, text });
}

// ---------------------------------------------------------------------------
// Renewal reminders (daily job). Parent only; nothing is ever charged automatically.
// ---------------------------------------------------------------------------

const RENEW_NOTICE_DAYS = 30;

/**
 * Emails the parent twice per path: about 30 days before a student's access
 * ends, and once just after it ends. Each email links to the family page,
 * where they can buy another year. Logged in notification_log so each is sent once.
 */
export async function sendRenewalReminders(now = new Date()) {
  const db = supabaseAdmin();
  const DAY = 86_400_000;
  const { data: families } = await db.from("family_accounts").select("org_id, parent_email, parent_name");
  let sent = 0;
  for (const fam of families ?? []) {
    const { data: kids } = await db.from("learners").select("id, display_name").eq("org_id", fam.org_id);
    for (const kid of kids ?? []) {
      const ends = await studentAccess(kid.id);
      const soon: Test[] = [];
      const ended: Test[] = [];
      for (const t of ["sat", "act"] as Test[]) {
        const end = ends[t]?.getTime();
        if (!end) continue;
        if (end > now.getTime() && end - now.getTime() <= RENEW_NOTICE_DAYS * DAY) soon.push(t);
        else if (end <= now.getTime() && now.getTime() - end <= 3 * DAY) ended.push(t);
      }
      for (const [kind, tests] of [["family_renew_soon", soon], ["family_access_ended", ended]] as const) {
        if (!tests.length) continue;
        // One email per student, per kind, per end date (a renewal moves the end date, so the next year gets its own).
        const tag = `${kind}:${tests.map((t) => `${t}@${ends[t]!.toISOString().slice(0, 10)}`).join(",")}`;
        const { count } = await db
          .from("notification_log")
          .select("id", { count: "exact", head: true })
          .eq("org_id", fam.org_id)
          .eq("learner_id", kid.id)
          .eq("kind", tag);
        if (count) continue;
        const first = kid.display_name.split(/\s+/)[0];
        const parentFirst = (fam.parent_name ?? "").trim().split(/\s+/)[0];
        const list = tests.map((t) => `${t.toUpperCase()} prep: ${kind === "family_renew_soon" ? "ends" : "ended"} ${day(ends[t])}`);
        const which = tests.map((t) => t.toUpperCase()).join(" and ");
        const text = [
          `Hi${parentFirst ? ` ${parentFirst}` : ""},`,
          "",
          kind === "family_renew_soon"
            ? `A heads-up: ${first}'s ${which} prep access ends soon.`
            : `${first}'s ${which} prep year is over, so the courses are now closed. Their progress and practice test scores are saved.`,
          "",
          ...list,
          "",
          "Nothing renews and you won't be charged. This was a one-time purchase, not a membership.",
          `If ${first} wants another year, you can buy one on your family page (sign in with this email):`,
          `${SITE}/family`,
          kind === "family_renew_soon" ? "Buying before the end date adds a full year on top, so no days are lost." : "",
          "",
          "STRATLEARN",
        ]
          .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
          .join("\n");
        const status = await sendEmail({
          to: [fam.parent_email],
          subject: kind === "family_renew_soon" ? `${first}'s ${which} prep ends ${day(ends[tests[0]])}` : `${first}'s ${which} prep year has ended`,
          text,
        });
        await db.from("notification_log").insert({ org_id: fam.org_id, kind: tag, learner_id: kid.id, sent_to: fam.parent_email, status });
        if (status === "sent") sent++;
      }
    }
  }
  return sent;
}
