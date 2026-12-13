"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { randomToken } from "@/lib/staff";
import { cleanDomain } from "@/lib/scorm";
import { requireOwner } from "../../../owner-actions";

export type ScormState = { error?: string; ok?: string };
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Reads the settings shared by "new" and "save". */
function readSettings(f: FormData) {
  const capText = str(f, "cap");
  const cap = capText ? Number(capText) : null;
  const domains = [...new Set(str(f, "domains").split(/[\s,]+/).map(cleanDomain).filter(Boolean))];
  const ends = str(f, "endsOn");
  const start = str(f, "periodStart");
  return {
    error:
      cap != null && (!Number.isInteger(cap) || cap < 1)
        ? "Worker limit: a whole number, or leave it blank for no limit."
        : ends && !DATE.test(ends)
          ? "Check the end date."
          : domains.some((d) => !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d))
            ? "Allowed sites: web addresses like acme.bamboohr.com, one per line."
            : null,
    row: {
      name: str(f, "name"),
      worker_cap: cap,
      allowed_domains: domains,
      all_courses: str(f, "scope") === "all",
      ends_on: ends || null,
      ...(DATE.test(start) ? { period_start: start } : {}),
      notes: str(f, "notes") || null,
    },
    packs: f.getAll("packs").map(String).filter(Boolean),
  };
}

export async function createScormClient(_p: ScormState, f: FormData): Promise<ScormState> {
  await requireOwner();
  const { error: bad, row, packs } = readSettings(f);
  if (!row.name) return { error: "Give the client a name." };
  if (bad) return { error: bad };
  const db = supabaseAdmin();
  const { data, error } = await db.from("scorm_clients").insert({ ...row, license_key: randomToken(16) }).select("id").single();
  if (error || !data) return { error: error?.message.includes("scorm_clients") ? "Run the SCORM database update first." : error?.message ?? "Couldn't save." };
  if (!row.all_courses && packs.length) await db.from("scorm_client_packs").insert(packs.map((pack_id) => ({ client_id: data.id, pack_id })));
  redirect(`/admin/owner/scorm/${data.id}`);
}

export async function updateScormClient(_p: ScormState, f: FormData): Promise<ScormState> {
  await requireOwner();
  const id = str(f, "id");
  const { error: bad, row, packs } = readSettings(f);
  if (!row.name) return { error: "Give the client a name." };
  if (bad) return { error: bad };
  const db = supabaseAdmin();
  const { error } = await db.from("scorm_clients").update(row).eq("id", id);
  if (error) return { error: error.message };
  await db.from("scorm_client_packs").delete().eq("client_id", id);
  if (!row.all_courses && packs.length) await db.from("scorm_client_packs").insert(packs.map((pack_id) => ({ client_id: id, pack_id })));
  revalidatePath("/admin/owner/scorm", "layout");
  return { ok: "Saved. Changes reach their courses right away." };
}

/** The on/off switch. Off = every zip shows "ask your HR team" instead of the course. */
export async function setScormStatus(f: FormData) {
  await requireOwner();
  const id = str(f, "id");
  const status = str(f, "status") === "off" ? "off" : "active";
  await supabaseAdmin().from("scorm_clients").update({ status }).eq("id", id);
  revalidatePath("/admin/owner/scorm", "layout");
}

/** A new license key: every zip they have stops working until they upload new ones. */
export async function newScormKey(f: FormData) {
  await requireOwner();
  const id = str(f, "id");
  if (str(f, "confirm") !== "yes") return;
  await supabaseAdmin().from("scorm_clients").update({ license_key: randomToken(16) }).eq("id", id);
  revalidatePath("/admin/owner/scorm", "layout");
}

/** New license year: restarts the worker count (use on renewal). */
export async function startNewYear(f: FormData) {
  await requireOwner();
  const id = str(f, "id");
  const today = new Date().toISOString().slice(0, 10);
  await supabaseAdmin().from("scorm_clients").update({ period_start: today }).eq("id", id);
  revalidatePath("/admin/owner/scorm", "layout");
}
