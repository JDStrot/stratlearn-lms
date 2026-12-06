"use client";

import { useActionState } from "react";
import { emailMeSignIn, type ResendState } from "../actions";

/** "Email these to me": the student's sign-in link, team code, name and PIN, to the parent's email. */
export function EmailMeButton({ session }: { session: string }) {
  const [state, action, pending] = useActionState<ResendState, FormData>(emailMeSignIn, {});
  return (
    <form action={action} className="flex flex-col items-start gap-2">
      <input type="hidden" name="session" value={session} />
      <button className="btn btn-ghost btn-sm" disabled={pending || !!state.ok}>
        {pending ? "Sending…" : state.ok ? "Sent" : "Email these to me"}
      </button>
      {state.ok && <p role="status" className="text-sm text-success">{state.ok}</p>}
      {state.error && <p role="alert" className="text-sm text-error">{state.error}</p>}
    </form>
  );
}
