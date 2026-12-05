"use client";

import { useActionState } from "react";
import { deleteStudent, newStudentPin, sendParentLink, setStudentEmail, type ParentState } from "./actions";

function Note({ state }: { state: ParentState }) {
  if (state.error) return <p role="alert" className="text-sm text-error">{state.error}</p>;
  if (state.ok) return <p role="status" className="text-sm text-success">{state.ok}</p>;
  return null;
}

export function NewPin({ student }: { student: string }) {
  const [state, action, pending] = useActionState<ParentState, FormData>(newStudentPin, {});
  return (
    <form action={action} className="flex flex-col items-start gap-2">
      <input type="hidden" name="student" value={student} />
      {state.pin ? (
        <p className="text-lg">
          New PIN: <strong className="tracking-[0.3em]">{state.pin}</strong>{" "}
          <span className="text-sm text-muted">(shows once)</span>
        </p>
      ) : (
        <button className="btn btn-ghost btn-sm" disabled={pending}>{pending ? "Making…" : "Make a new PIN"}</button>
      )}
      <Note state={state} />
    </form>
  );
}

export function StudentEmail({ student, email }: { student: string; email: string }) {
  const [state, action, pending] = useActionState<ParentState, FormData>(setStudentEmail, {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="student" value={student} />
      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-muted">Student&apos;s email, for &quot;Email me a link&quot; (optional)</span>
        <div className="flex gap-2">
          <input name="email" type="email" defaultValue={email} maxLength={200} className="field flex-1" />
          <button className="btn btn-ghost btn-sm" disabled={pending}>Save</button>
        </div>
      </label>
      <Note state={state} />
    </form>
  );
}

export function DeleteStudent({ student, first }: { student: string; first: string }) {
  const [state, action, pending] = useActionState<ParentState, FormData>(deleteStudent, {});
  if (state.ok) return <p role="status" className="text-success">{state.ok}</p>;
  return (
    <form action={action} className="flex flex-col gap-2 rounded-[10px] border border-error/30 p-4">
      <input type="hidden" name="student" value={student} />
      <p className="text-[0.95rem]">
        Delete {first}&apos;s account and all their progress, scores and certificates. This can&apos;t be undone, and
        remaining access is not refunded automatically.
      </p>
      <label className="flex flex-wrap items-center gap-2 text-sm">
        Type DELETE to confirm
        <input name="confirm" autoComplete="off" className="field !min-h-[40px] w-36" />
        <button className="btn btn-sm border border-error text-error" disabled={pending}>{pending ? "Deleting…" : "Delete"}</button>
      </label>
      <Note state={state} />
    </form>
  );
}

export function ParentLogin() {
  const [state, action, pending] = useActionState<ParentState, FormData>(sendParentLink, {});
  if (state.ok) return <p role="status" className="text-lg text-plum">{state.ok}</p>;
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="label text-plum">The email you used to buy</span>
        <input name="email" type="email" required autoComplete="email" className="field" />
      </label>
      <Note state={state} />
      <button className="btn btn-primary" disabled={pending}>{pending ? "Sending…" : "Email me a sign-in link"}</button>
    </form>
  );
}
