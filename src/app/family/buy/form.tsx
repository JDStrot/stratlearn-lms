"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { startCheckout, type BuyState } from "../actions";

type Product = "sat" | "act" | "both";

const PLANS: { id: Product; title: string; blurb: string }[] = [
  { id: "sat", title: "SAT", blurb: "Digital SAT lessons, Desmos tips, 2 full practice tests" },
  { id: "act", title: "ACT", blurb: "ACT lessons incl. Science and Essay, 2 full practice tests" },
  { id: "both", title: "SAT + ACT", blurb: "Not sure which test? Get both." },
];

export function BuyForm({
  plan,
  prices,
  stamp,
  parent,
  student,
  year,
  charity,
}: {
  plan: Product;
  prices: Record<Product, string>;
  stamp: string;
  parent: { email: string; name: string } | null;
  student: { id: string; first: string } | null;
  year: number;
  charity: { name: string; url: string; percent: number };
}) {
  const [state, action, pending] = useActionState<BuyState, FormData>(startCheckout, {});
  const [pick, setPick] = useState<Product>(plan);
  const years = Array.from({ length: 19 }, (_, i) => year - 10 - i); // ages about 10 to 28

  if (state.under13) {
    return (
      <div role="alert" className="flex flex-col items-start gap-4">
        <p className="text-2xl text-plum">Sorry, this is for students 13 and older.</p>
        <p className="text-muted">We can&apos;t set up an account for a student under 13. You have not been charged.</p>
        <Link href="/contact" className="btn btn-ghost btn-sm">Questions? Contact us</Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="plan" value={pick} />
      <input type="hidden" name="stamp" value={stamp} />
      {student && <input type="hidden" name="student" value={student.id} />}
      {/* Bots fill this in; people never see it. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <fieldset>
        <legend className="label mb-2 text-plum">Which test?</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {PLANS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={pick === p.id}
              onClick={() => setPick(p.id)}
              className={`flex min-h-[96px] flex-col items-start gap-1 rounded-[14px] border px-4 py-3 text-left transition ${
                pick === p.id ? "border-plum bg-plum text-white" : "border-line bg-white text-plum hover:bg-mist"
              }`}
            >
              <span className="text-lg font-semibold">{p.title}</span>
              {p.id === "both" && (
                <span className={`label -mt-1 text-[0.68rem] ${pick === p.id ? "text-white/80" : "text-violet"}`}>Best value</span>
              )}
              <span className="text-2xl font-semibold">{prices[p.id]}</span>
              <span className={`text-[0.85rem] leading-snug ${pick === p.id ? "text-white/85" : "text-muted"}`}>{p.blurb}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">One-time purchase for 1 year, not a membership. No recurring fees. All sales are final.</p>
        <p className="mt-1 text-sm text-plum">
          ♥ {charity.percent}% of proceeds goes to{" "}
          <a href={charity.url} target="_blank" rel="noreferrer">{charity.name}</a>.
        </p>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="label mb-2 text-plum">You (parent or guardian)</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm text-muted">Your name</span>
            <input name="parentName" required maxLength={80} autoComplete="name" defaultValue={parent?.name ?? ""} className="field" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm text-muted">Your email (receipt and progress)</span>
            {parent ? (
              <input value={parent.email} readOnly className="field bg-mist" aria-readonly="true" />
            ) : (
              <input name="parentEmail" type="email" required maxLength={200} autoComplete="email" className="field" />
            )}
          </label>
        </div>
      </fieldset>

      {!student && (
        <fieldset className="flex flex-col gap-4">
          <legend className="label mb-2 text-plum">Your student</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-muted">First name</span>
              <input name="studentFirst" required maxLength={40} autoComplete="off" className="field" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-muted">Last initial</span>
              <input name="studentLast" required maxLength={1} pattern="[A-Za-zÀ-ÿ]" title="One letter" autoComplete="off" autoCapitalize="characters" className="field" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-muted">Birth year</span>
              <select name="birthYear" required defaultValue="" className="field">
                <option value="" disabled>Pick a year</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-muted">Student&apos;s email <span className="text-muted">(optional)</span></span>
              <input name="studentEmail" type="email" maxLength={200} autoComplete="off" className="field" />
            </label>
          </div>
          <p className="-mt-1 text-sm text-muted">
            With their email, they get a sign-in link right away. Without it, you get a link, QR code and PIN to hand them.
          </p>
        </fieldset>
      )}

      <label className="flex items-start gap-3 text-[0.95rem]">
        <input type="checkbox" name="consent" required className="mt-1 size-5 shrink-0 accent-[var(--plum)]" />
        <span>
          I am the parent or legal guardian{student ? "" : ", and my student is 13 or older"}. I agree to the{" "}
          <Link href="/terms#students-under-18" target="_blank">Terms</Link> and{" "}
          <Link href="/privacy#students-under-18" target="_blank">Privacy Policy</Link>, and I give consent for my student to use STRATLEARN.
        </span>
      </label>

      {state.error && (
        <p role="alert" className="rounded-[10px] border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">{state.error}</p>
      )}
      <button className="btn btn-primary" disabled={pending}>
        {pending ? "Opening checkout…" : `Continue to payment · ${prices[pick]}`}
      </button>
      <p className="-mt-2 text-center text-sm text-muted">Secure checkout by Stripe. Card, Apple Pay or Google Pay.</p>
    </form>
  );
}
