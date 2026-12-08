"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { requireOwner } from "../../../owner-actions";
import { MIN_AGE, POLICY_VERSION, ageFromBirthYear, fulfilOrder, isProduct } from "@/lib/family";

export type CompState = { error?: string; ok?: string; pin?: string };
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/**
 * A free (complimentary) family account: testers, partners, giveaways.
 * Same as a paid order, at $0: it makes the Family team, the student, one
 * year of access, and sends the parent (and student) their sign-in emails.
 * $0 orders add nothing to the charity or seller totals.
 */
export async function createCompFamily(_p: CompState, f: FormData): Promise<CompState> {
  const s = await requireOwner();
  const product = str(f, "product");
  const parentName = str(f, "parentName");
  const parentEmail = str(f, "parentEmail").toLowerCase();
  const first = str(f, "studentFirst");
  const last = str(f, "studentLast");
  const studentEmail = str(f, "studentEmail").toLowerCase();
  const birthYear = Number(str(f, "birthYear"));
  if (!isProduct(product)) return { error: "Pick SAT, ACT or both." };
  if (!parentName || !EMAIL.test(parentEmail)) return { error: "Enter the parent's name and email." };
  if (!first) return { error: "Enter the student's first name." };
  if (studentEmail && (!EMAIL.test(studentEmail) || studentEmail === parentEmail)) return { error: "Check the student's email (it must be their own)." };
  if (!Number.isInteger(birthYear) || ageFromBirthYear(birthYear) < MIN_AGE) return { error: `Students must be ${MIN_AGE} or older (check the birth year).` };

  const db = supabaseAdmin();
  const { data: order, error } = await db
    .from("family_orders")
    .insert({
      product,
      amount_cents: 0,
      parent_email: parentEmail,
      parent_name: parentName,
      student_first: first,
      student_last: last || null,
      student_email: studentEmail || null,
      student_birth_year: birthYear,
      consent_policy_version: `${POLICY_VERSION} (complimentary, entered by STRATLEARN owner)`,
    })
    .select("id")
    .single();
  if (error || !order) return { error: error?.message ?? "Couldn't save." };
  const res = await fulfilOrder(order.id, null);
  if (res.state !== "done") return { error: "Saved, but setup didn't finish. Reload Family sales and check the order." };
  await db.from("admin_events").insert({ org_id: res.orgId, actor_id: s.userId, action: "family.complimentary", details: { order: order.id, product } });
  revalidatePath("/admin/owner/family");
  return {
    ok: `Done. ${first} has ${product === "both" ? "SAT + ACT" : product.toUpperCase()} prep for 1 year. Sign-in emails went to ${parentEmail}${studentEmail ? ` and ${studentEmail}` : ""}.`,
    pin: res.pin,
  };
}
