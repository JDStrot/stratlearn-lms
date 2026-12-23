"use client";

import { useActionState } from "react";
import { changeMyPassword, type FormState } from "../../actions";
import { Field, Notice } from "../../ui";

export function ChangePassword({ email, askCurrent }: { email: string; askCurrent: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(changeMyPassword, {});
  return (
    <form action={action} className="grid gap-4">
      {/* Lets password managers save the new password under the right email. */}
      <input type="email" name="email" value={email} readOnly hidden autoComplete="username" />
      {askCurrent && (
        <Field label="Current password" hint="Forgot it? Sign out, then sign in with Email me a link. You won't need it.">
          <input name="current" type="password" autoComplete="current-password" required className="field" />
        </Field>
      )}
      <Field label="New password" hint="At least 8 characters.">
        <input name="password" type="password" autoComplete="new-password" minLength={8} required className="field" />
      </Field>
      <Field label="New password again">
        <input name="again" type="password" autoComplete="new-password" minLength={8} required className="field" />
      </Field>
      <Notice state={state} />
      <button disabled={pending} className="btn btn-primary btn-sm self-start">{pending ? "Saving..." : "Change password"}</button>
    </form>
  );
}
