"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServer } from "@/lib/supabase/server";
import { checkStamp } from "@/lib/spam";
import { siteOrigin } from "@/lib/origin";
import { createCheckoutSession, getCheckoutSession, stripeReady } from "@/lib/stripe";
import { randomPin } from "@/lib/staff";
import {
  MIN_AGE,
  POLICY_VERSION,
  PRODUCTS,
  ageFromBirthYear,
  emailSignInDetails,
  type FamilyOrder,
  isProduct,
  priceFor,
  studentAccess,
} from "@/lib/family";
import { currentParent } from "./parent";

export type BuyState = { error?: string; under13?: boolean };
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/**
 * Order form -> one pending order (with the parent's consent record) -> Stripe Checkout.
 * Nothing is made in the LMS until Stripe says the payment went through.
 */
export async function startCheckout(_prev: BuyState, f: FormData): Promise<BuyState> {
  if (!stripeReady()) return { error: "Checkout isn't switched on yet. Please try again soon." };
  if (str(f, "website")) return { error: "Something went wrong. Please reload and try again." };
  const stamp = checkStamp(f.get("stamp"));
  if (stamp === "stale") return { error: "This page was open a long time. Please reload it and try again." };
  if (stamp === "bot") return { error: "That was quick! Please check the form and press the button again." };

  const product = str(f, "plan");
  if (!isProduct(product)) return { error: "Pick SAT, ACT or both." };
  const db = supabaseAdmin();
  const parent = await currentParent();

  // Renewing or adding a test for a student the signed-in parent already has.
  const studentId = str(f, "student");
  let learnerId: string | null = null;
  const orgId: string | null = parent?.orgId ?? null;
  let parentEmail = str(f, "parentEmail").toLowerCase();
  let parentName = str(f, "parentName");
  if (parent) {
    parentEmail = parent.email;
    parentName = parentName || parent.name || "";
  }
  if (studentId) {
    if (!parent) return { error: "Please sign in to your family page first." };
    const { data: kid } = await db.from("learners").select("id").eq("id", studentId).eq("org_id", parent.orgId).maybeSingle();
    if (!kid) return { error: "We couldn't find that student on your family account." };
    learnerId = kid.id;
  }

  const student = learnerId
    ? null
    : {
        first: str(f, "studentFirst").slice(0, 40),
        // Last initial only: collect as little as possible about students (Jesse, 2026-12-06).
        last: str(f, "studentLast").normalize("NFC").slice(0, 1).toUpperCase(),
        email: str(f, "studentEmail").toLowerCase(),
        birthYear: Number(str(f, "birthYear")),
      };
  if (!parentName || parentName.length > 80) return { error: "Enter your name." };
  if (!EMAIL.test(parentEmail) || parentEmail.length > 200) return { error: "Enter your email." };
  if (student) {
    if (!student.first) return { error: "Enter your student's first name." };
    if (student.email && (!EMAIL.test(student.email) || student.email.length > 200)) return { error: "Check your student's email, or leave it blank." };
    if (student.email && student.email === parentEmail) return { error: "Use your student's own email, or leave it blank. Your email gets the receipt." };
    const year = new Date().getUTCFullYear();
    if (!Number.isInteger(student.birthYear) || student.birthYear < year - 30 || student.birthYear > year) return { error: "Pick your student's birth year." };
    if (ageFromBirthYear(student.birthYear) < MIN_AGE)
      return { under13: true, error: `Sorry, STRATLEARN Test Prep is for students ${MIN_AGE} and older, so we can't set up this account. You have not been charged.` };
  }
  if (f.get("consent") !== "on") return { error: "Please check the box to confirm you are the parent or guardian and agree to the Terms and Privacy Policy." };

  // A few tries an hour per parent is plenty.
  const { count } = await db
    .from("family_orders")
    .select("id", { count: "exact", head: true })
    .eq("parent_email", parentEmail)
    .gte("created_at", new Date(Date.now() - 3_600_000).toISOString());
  if ((count ?? 0) >= 10) return { error: "Too many tries. Please wait an hour, or contact us." };

  const amount = priceFor(product, learnerId ? await studentAccess(learnerId) : {});
  const h = await headers();
  const { data: order, error } = await db
    .from("family_orders")
    .insert({
      product,
      amount_cents: amount,
      parent_email: parentEmail,
      parent_name: parentName,
      student_first: student?.first ?? null,
      student_last: student?.last || null,
      student_email: student?.email || null,
      student_birth_year: student?.birthYear ?? null,
      consent_policy_version: POLICY_VERSION,
      consent_ip: (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || null,
      org_id: orgId,
      learner_id: learnerId,
    })
    .select("id")
    .single();
  if (error || !order) {
    console.error("family order", error?.message);
    return {
      error: /family_orders|schema cache/.test(error?.message ?? "")
        ? "Checkout isn't switched on yet. Please try again soon."
        : "Something went wrong. Please try again.",
    };
  }

  const origin = await siteOrigin();
  const who = student ? student.first : "your student";
  let url: string | null = null;
  try {
    const session = await createCheckoutSession(
      {
        mode: "payment",
        // Card covers Apple Pay and Google Pay too. Instant, so access starts right away.
        // Stripe dropped payment_method_types for Checkout (API 2026-09-30); this is its replacement.
        allowed_payment_method_types: ["card"],
        customer_email: parentEmail,
        client_reference_id: order.id,
        // Student details for Stripe: first name, last initial and plan only. Email and
        // birth year stay in our order record, so less of a minor's data leaves the app.
        metadata: {
          order_id: order.id,
          kind: "family_test_prep",
          plan: product,
          student_first: student?.first || undefined,
          student_last_initial: student?.last || undefined,
          student_has_email: student ? (student.email ? "yes" : "no") : undefined,
          renewal_for_student: learnerId ?? undefined,
        },
        payment_intent_data: {
          metadata: { order_id: order.id, kind: "family_test_prep" },
          description: `${PRODUCTS[product].name} (1 year) for ${who}`,
        },
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: amount,
              product_data: {
                name: `${PRODUCTS[product].name}, 1 year`,
                description: `One-time payment for ${who}. Self-paced lessons and full practice tests. Not a membership: no recurring fees. All sales are final.`,
              },
            },
          },
        ],
        success_url: `${origin}/family/done?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/family/buy?plan=${product}${learnerId ? `&student=${learnerId}` : ""}&canceled=1`,
      },
      `family-order-${order.id}`,
    );
    url = session.url;
    await db.from("family_orders").update({ stripe_session_id: session.id }).eq("id", order.id);
  } catch (e) {
    console.error("stripe checkout", e);
    await db.from("family_orders").update({ status: "canceled" }).eq("id", order.id);
    return { error: "We couldn't open checkout just now. Please try again in a minute." };
  }
  if (!url) return { error: "We couldn't open checkout just now. Please try again in a minute." };
  redirect(url);
}

// ---------------------------------------------------------------------------
// The parent's family page
// ---------------------------------------------------------------------------

export type ParentState = { error?: string; ok?: string; pin?: string };

/** Emails the parent a sign-in link for /family (only if they have a family account). */
export async function sendParentLink(_prev: ParentState, f: FormData): Promise<ParentState> {
  const email = str(f, "email").toLowerCase();
  if (!EMAIL.test(email)) return { error: "Enter the email you used to buy." };
  const { data: fam } = await supabaseAdmin().from("family_accounts").select("org_id").eq("parent_email", email).maybeSingle();
  if (fam) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true, emailRedirectTo: `${await siteOrigin()}/auth/callback?next=/family` },
    });
    if (error) console.error("family parent link", error.message);
  }
  // Same answer either way: never reveal who has an account.
  return { ok: "If that email has a family account, a sign-in link is on its way. Open it on this device." };
}

async function ownStudent(f: FormData) {
  const parent = await currentParent();
  if (!parent) redirect("/family/login");
  const id = str(f, "student");
  const { data } = await supabaseAdmin()
    .from("learners")
    .select("id, display_name, email, auth_user_id")
    .eq("id", id)
    .eq("org_id", parent.orgId)
    .maybeSingle();
  return data ? { parent, student: data } : null;
}

/** A new PIN for the student, shown once. */
export async function newStudentPin(_prev: ParentState, f: FormData): Promise<ParentState> {
  const own = await ownStudent(f);
  if (!own) return { error: "We couldn't find that student." };
  const pin = randomPin(4);
  const { error } = await supabaseAdmin().rpc("set_learner_pin", { p_learner_id: own.student.id, p_pin: pin });
  if (error) return { error: "Couldn't make a new PIN. Please try again." };
  // The first PIN on the thank-you page no longer works either.
  await supabaseAdmin().from("family_orders").update({ starter_pin: null }).eq("learner_id", own.student.id);
  await supabaseAdmin().from("admin_events").insert({ org_id: own.parent.orgId, action: "family.pin_reset", details: { learner_id: own.student.id } });
  return { ok: "New PIN made. The old one no longer works.", pin };
}

/** Add or change the student's own email (for "Email me a link"), or remove it. */
export async function setStudentEmail(_prev: ParentState, f: FormData): Promise<ParentState> {
  const own = await ownStudent(f);
  if (!own) return { error: "We couldn't find that student." };
  const email = str(f, "email").toLowerCase();
  if (email && !EMAIL.test(email)) return { error: "Check the email." };
  if (email && email === own.parent.email) return { error: "Use your student's own email." };
  const { error } = await supabaseAdmin()
    .from("learners")
    .update({ email: email || null, auth_user_id: email === (own.student.email ?? "") ? own.student.auth_user_id : null })
    .eq("id", own.student.id);
  if (error) return { error: error.code === "23505" ? "That email is already on your family account." : "Couldn't save. Please try again." };
  revalidatePath("/family");
  return { ok: email ? `Saved. ${own.student.display_name.split(" ")[0]} can now tap "Email me a link".` : "Email removed." };
}

/**
 * Deletes the student and everything about them: progress, scores,
 * certificates, badges, XP, sign-in account. Orders keep only the payment
 * facts (amount, date) for the books; the student's details are wiped.
 */
export async function deleteStudent(_prev: ParentState, f: FormData): Promise<ParentState> {
  const own = await ownStudent(f);
  if (!own) return { error: "We couldn't find that student." };
  if (str(f, "confirm").toLowerCase() !== "delete") return { error: 'Type DELETE to confirm.' };
  const db = supabaseAdmin();
  const { student, parent } = own;
  await db
    .from("family_orders")
    .update({ student_first: null, student_last: null, student_email: null, student_birth_year: null })
    .eq("learner_id", student.id);
  await db.from("family_orders").update({ starter_pin: null }).eq("learner_id", student.id);
  const { error } = await db.from("learners").delete().eq("id", student.id);
  if (error) return { error: "Couldn't delete just now. Please try again or contact us." };
  if (student.auth_user_id) {
    const { count } = await db.from("learners").select("id", { count: "exact", head: true }).eq("auth_user_id", student.auth_user_id);
    const { count: staff } = await db.from("staff_members").select("user_id", { count: "exact", head: true }).eq("user_id", student.auth_user_id);
    if (!count && !staff) await db.auth.admin.deleteUser(student.auth_user_id);
  }
  await db.from("admin_events").insert({ org_id: parent.orgId, action: "family.student_deleted", details: { by: parent.email } });
  revalidatePath("/family");
  return { ok: "Deleted. Their data is gone from the app now, and from backups within 30 days." };
}

// ---------------------------------------------------------------------------
// Thank-you page
// ---------------------------------------------------------------------------

export type ResendState = { error?: string; ok?: string };

/**
 * "Email these to me": sends the student's sign-in link, QR link, team code,
 * name and PIN to the parent's email on the order (never anywhere else).
 * Proven by the Stripe Checkout session id from the thank-you page's URL.
 */
export async function emailMeSignIn(_prev: ResendState, f: FormData): Promise<ResendState> {
  const id = str(f, "session");
  if (!stripeReady() || !/^cs_[A-Za-z0-9_]+$/.test(id)) return { error: "We couldn't find that order." };
  let session;
  try {
    session = await getCheckoutSession(id);
  } catch {
    return { error: "We couldn't find that order." };
  }
  if (session.payment_status !== "paid") return { error: "Your payment hasn't come through yet." };
  const db = supabaseAdmin();
  const { data } = await db
    .from("family_orders")
    .select("*")
    .eq("id", session.metadata?.order_id ?? session.client_reference_id ?? "")
    .maybeSingle();
  const order = data as FamilyOrder | null;
  if (!order || order.stripe_session_id !== session.id || order.status !== "fulfilled" || !order.learner_id) {
    return { error: "We couldn't find that order." };
  }
  // A few sends an hour is plenty.
  const { count } = await db
    .from("admin_events")
    .select("id", { count: "exact", head: true })
    .eq("org_id", order.org_id)
    .eq("action", "family.sign_in_emailed")
    .gte("created_at", new Date(Date.now() - 3_600_000).toISOString());
  if ((count ?? 0) >= 3) return { error: "We've sent these a few times already. Please check your inbox and spam folder." };
  const sent = await emailSignInDetails(order);
  if (sent !== "sent") return { error: "We couldn't send the email just now. Your receipt email has the same details." };
  await db.from("admin_events").insert({ org_id: order.org_id, action: "family.sign_in_emailed", details: { order: order.id } });
  return { ok: `Sent to ${order.parent_email}.` };
}
