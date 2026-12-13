import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { blockedReason, type ScormClient } from "@/lib/scorm";
import { requireOwner } from "../../../owner-actions";
import { fmtDate } from "../../../data";
import { PageHead } from "../../../ui";
import { NewScormClient } from "./forms";

export const metadata = { title: "STRATLEARN · SCORM clients" };
export const dynamic = "force-dynamic";

/** Clients who play our courses inside their own HR system or LMS (SCORM export). */
export default async function ScormClients() {
  await requireOwner();
  const db = supabaseAdmin();
  const [{ data, error }, { data: packs }, { data: learners }] = await Promise.all([
    db.from("scorm_clients").select("*").order("name"),
    db.from("packs").select("id, title").eq("is_published", true).order("title"),
    db.from("scorm_learners").select("client_id, last_seen").limit(200000),
  ]);
  const clients = (data ?? []) as ScormClient[];
  const workers = (c: ScormClient) => (learners ?? []).filter((l) => l.client_id === c.id && l.last_seen >= c.period_start).length;

  return (
    <>
      <p className="mb-2"><Link href="/admin/owner" className="label">← All clients</Link></p>
      <PageHead eyebrow="★ STRATLEARN owner portal" title={<>SCORM <em>clients</em></>} />
      <p className="mb-6 max-w-2xl">
        For companies that keep their own HR system or LMS. They upload small SCORM files that hold no course content. Each one opens
        the real course from STRATLEARN, so you can count their workers, switch them off, and every course update reaches them on its own.
      </p>
      {error && <p className="mb-6 text-error">Run the SCORM database update (supabase/migrations/20261213000001_scorm_dispatch.sql) first.</p>}
      <div className="mb-8"><NewScormClient packs={packs ?? []} /></div>
      {!!clients.length && (
        <table className="w-full text-left text-sm">
          <thead><tr><th className="py-2">Client</th><th>Status</th><th>Workers this year</th><th>Plan ends</th><th>Last used</th></tr></thead>
          <tbody>
            {clients.map((c) => {
              const why = blockedReason(c);
              return (
                <tr key={c.id} className="border-t border-line">
                  <td className="py-2"><Link href={`/admin/owner/scorm/${c.id}`}>{c.name}</Link></td>
                  <td>{why === "off" ? <span className="chip text-error">Off</span> : why === "ended" ? <span className="chip text-error">Ended</span> : <span className="chip text-success">On</span>}</td>
                  <td>{workers(c)}{c.worker_cap ? ` of ${c.worker_cap}` : ""}</td>
                  <td>{c.ends_on ? fmtDate(`${c.ends_on}T12:00:00Z`) : "No end date"}</td>
                  <td>{c.last_launch_at ? fmtDate(c.last_launch_at) : "Not yet"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}
