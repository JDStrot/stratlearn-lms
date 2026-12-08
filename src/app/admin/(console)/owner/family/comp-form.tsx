"use client";

import { useActionState } from "react";
import { createCompFamily, type CompState } from "./actions";

/** Owner form: give a family free access (testers, partners, giveaways). Sends their sign-in emails. */
export function CompForm({ year }: { year: number }) {
  const [state, action, pending] = useActionState<CompState, FormData>(createCompFamily, {});
  const years = Array.from({ length: 19 }, (_, i) => year - 10 - i);
  return (
    <form action={action} className="card mb-10 flex max-w-3xl flex-col gap-4 p-6">
      <h2 className="text-2xl">Give a free family account</h2>
      <p className="text-sm text-muted">For testers and partners. One year, no charge, not counted in sales. Sends the parent (and student, if you add their email) their sign-in emails right away.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">Parent name<input name="parentName" required className="field" /></label>
        <label className="flex flex-col gap-1 text-sm">Parent email<input name="parentEmail" type="email" required className="field" /></label>
        <label className="flex flex-col gap-1 text-sm">Student first name<input name="studentFirst" required className="field" /></label>
        <label className="flex flex-col gap-1 text-sm">Student last name or initial<input name="studentLast" className="field" /></label>
        <label className="flex flex-col gap-1 text-sm">
          Student birth year
          <select name="birthYear" required defaultValue="" className="field">
            <option value="" disabled>Pick a year</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">Student email (optional)<input name="studentEmail" type="email" className="field" /></label>
        <label className="flex flex-col gap-1 text-sm">
          Tests
          <select name="product" defaultValue="both" className="field">
            <option value="both">SAT + ACT</option>
            <option value="sat">SAT</option>
            <option value="act">ACT</option>
          </select>
        </label>
      </div>
      {state.error && <p role="alert" className="text-sm text-error">{state.error}</p>}
      {state.ok && (
        <p role="status" className="text-sm text-success">
          {state.ok} {state.pin && <>Student PIN (shows once, also in the parent&apos;s email): <strong>{state.pin}</strong></>}
        </p>
      )}
      <button className="btn btn-primary btn-sm self-start" disabled={pending}>{pending ? "Setting up…" : "Create free account and send emails"}</button>
    </form>
  );
}
