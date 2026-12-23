import Link from "next/link";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/session";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LoginForm } from "./login-form";
import { providerFlags } from "@/lib/learner-auth";

export default async function Home({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  if (await readSession()) redirect("/learn");
  const { e } = await searchParams;
  return (
    <>
      <SiteHeader />
      <main id="main" className="on-dark">
        <div className="wrap grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
          <div className="flex flex-col gap-5">
            <p className="eyebrow">✦ Team training</p>
            <h1 className="text-[2.6rem] sm:text-6xl">
              Learning with a <em>strategy</em> behind it.
            </h1>
            <p className="max-w-md text-lg">Short, friendly courses you can finish on a break. Pick the easiest way in.</p>
            <ul className="sparkle-list hidden flex-col gap-2 text-[1.05rem] lg:flex">
              <li>Most courses take 5 to 8 minutes</li>
              <li>English or Spanish, any time</li>
              <li>Earn badges and a real certificate</li>
            </ul>
          </div>
          <section aria-labelledby="signin-title" className="card p-6 text-ink shadow-soft sm:p-9">
            <h2 id="signin-title" className="mb-1 text-[2.1rem] text-plum">
              Sign in <em className="text-violet">your</em> way
            </h2>
            <p className="mb-6 text-muted">Choose what works for you.</p>
            <LoginForm flags={providerFlags()} error={e} />
            <p className="mt-6 border-t border-line pt-4 text-center text-sm text-muted">
              Manager? <a href="/admin/login">Sign in to the manager console</a>
            </p>
            <p className="mt-3 text-center text-xs text-muted">
              By signing in you agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.{" "}
              <Link href="/resources?for=workers">Need help?</Link>
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
