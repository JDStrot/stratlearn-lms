/**
 * ref for forms that save. React clears a form once its action has run, which
 * makes drop-downs jump back to an old choice even though the new one was
 * saved. This keeps what the person picked on screen. (React mutes its own
 * onReset at that moment, so it has to be a plain browser listener.)
 */
export function keepChoices(form: HTMLFormElement | null) {
  const keep = (e: Event) => e.preventDefault();
  form?.addEventListener("reset", keep);
  return () => form?.removeEventListener("reset", keep);
}
