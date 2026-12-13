"use client";

import { useActionState, useState } from "react";
import { createScormClient, updateScormClient, type ScormState } from "./actions";
import { Field, Notice } from "../../../ui";

export type ScormClientRow = {
  id: string;
  name: string;
  worker_cap: number | null;
  allowed_domains: string[];
  all_courses: boolean;
  period_start: string;
  ends_on: string | null;
  notes: string | null;
};

function Settings({ c, packs, on }: { c?: ScormClientRow; packs: { id: string; title: string }[]; on: string[] }) {
  const [scope, setScope] = useState(c?.all_courses ? "all" : "packs");
  return (
    <>
      <Field label="Company name"><input name="name" defaultValue={c?.name} required className="field" /></Field>
      <Field label="Worker limit" hint="Most different workers per license year. Blank = no limit.">
        <input name="cap" defaultValue={c?.worker_cap ?? ""} inputMode="numeric" className="field" />
      </Field>
      <Field label="Plan ends on" hint="Courses stop playing after this day. Blank = no end date.">
        <input name="endsOn" type="date" defaultValue={c?.ends_on ?? ""} className="field" />
      </Field>
      {c && (
        <Field label="License year started" hint="Workers are counted from this day.">
          <input name="periodStart" type="date" defaultValue={c.period_start} className="field" />
        </Field>
      )}
      <div className="md:col-span-2">
        <Field
          label="Allowed sites (optional)"
          hint="Their training system's web address, one per line (like acme.bamboohr.com). Courses then only open from there. Blank = any site. Tip: leave blank at first, then copy from “Sites seen” below once they've tested."
        >
          <textarea name="domains" rows={2} defaultValue={(c?.allowed_domains ?? []).join("\n")} className="field font-mono text-sm" />
        </Field>
      </div>
      <fieldset className="md:col-span-2">
        <legend className="label mb-2 text-plum">Courses they get</legend>
        <div className="mb-3 flex flex-wrap gap-4">
          <label className="flex items-center gap-2"><input type="radio" name="scope" value="packs" checked={scope === "packs"} onChange={() => setScope("packs")} className="accent-[var(--plum)]" /> Chosen packs</label>
          <label className="flex items-center gap-2"><input type="radio" name="scope" value="all" checked={scope === "all"} onChange={() => setScope("all")} className="accent-[var(--plum)]" /> Every course in the library</label>
        </div>
        {scope === "packs" && (
          <div className="flex flex-wrap gap-2">
            {packs.map((p) => (
              <label key={p.id} className="chip cursor-pointer gap-2 !text-[0.8rem]">
                <input type="checkbox" name="packs" value={p.id} defaultChecked={on.includes(p.id)} className="accent-[var(--plum)]" /> {p.title}
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <div className="md:col-span-2">
        <Field label="Notes (only you see these)"><textarea name="notes" rows={2} defaultValue={c?.notes ?? ""} className="field" /></Field>
      </div>
    </>
  );
}

export function NewScormClient({ packs }: { packs: { id: string; title: string }[] }) {
  const [state, action, pending] = useActionState<ScormState, FormData>(createScormClient, {});
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="btn btn-primary">
        + New SCORM client
      </button>
    );
  return (
    <form action={action} className="card grid gap-4 p-6 md:grid-cols-2">
      <h2 className="text-3xl md:col-span-2">New SCORM <em>client</em></h2>
      <Settings packs={packs} on={[]} />
      <div className="flex flex-col gap-3 md:col-span-2">
        <Notice state={state} />
        <button disabled={pending} className="btn btn-primary self-start">{pending ? "Setting up..." : "Create SCORM client"}</button>
      </div>
    </form>
  );
}

export function ScormClientForm({ c, packs, on }: { c: ScormClientRow; packs: { id: string; title: string }[]; on: string[] }) {
  const [state, action, pending] = useActionState<ScormState, FormData>(updateScormClient, {});
  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      <input type="hidden" name="id" value={c.id} />
      <Settings c={c} packs={packs} on={on} />
      <div className="flex flex-col gap-3 md:col-span-2">
        <Notice state={state} />
        <button disabled={pending} className="btn btn-primary btn-sm self-start">Save</button>
      </div>
    </form>
  );
}
