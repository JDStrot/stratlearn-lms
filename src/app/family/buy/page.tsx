import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { formStamp } from "@/lib/spam";
import { stripeReady } from "@/lib/stripe";
import { ACCESS_DAYS, CHARITY, PRODUCTS, isProduct, money, priceFor, studentAccess, type Product } from "@/lib/family";
import { currentParent } from "../parent";
import { BuyForm } from "./form";

export const metadata = { title: "STRATLEARN · SAT & ACT Prep for your student" };
export const dynamic = "force-dynamic";

/**
 * Order page for SAT and ACT prep. The stratlearn.co /test-prep page links here:
 *   /family/buy?plan=sat | act | both
 * A signed-in parent can renew or add a test for a student: &student=<learner id>.
 */
export default async function Buy({ searchParams }: { searchParams: Promise<{ plan?: string; student?: string; canceled?: string }> }) {
  const sp = await searchParams;
  const plan: Product = isProduct(sp.plan) ? sp.plan : "both";
  const parent = await currentParent();

  let student: { id: string; first: string } | null = null;
  let prices: Record<Product, number> = { sat: PRODUCTS.sat.cents, act: PRODUCTS.act.cents, both: PRODUCTS.both.cents };
  if (parent && sp.student) {
    const { data } = await supabaseAdmin().from("learners").select("id, display_name").eq("id", sp.student).eq("org_id", parent.orgId).maybeSingle();
    if (data) {
      student = { id: data.id, first: data.display_name.split(/\s+/)[0] };
      const ends = await studentAccess(data.id);
      prices = { sat: priceFor("sat", ends), act: priceFor("act", ends), both: priceFor("both", ends) };
    }
  }

  return (
    <>
      <SiteHeader />
      <main id="main" className="on-dark flex-1">
        <div className="wrap grid items-start gap-10 py-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:py-20">
          <div className="flex flex-col gap-5">
            <p className="eyebrow">✦ SAT &amp; ACT Prep</p>
            <h1 className="text-[2.6rem] sm:text-6xl">
              {student ? <>Keep {student.first} <em>going</em>.</> : <>Set up your <em>student</em>.</>}
            </h1>
            <p className="max-w-md text-lg">
              {student
                ? `Renew or add a test for ${student.first}. Time left is never lost: a renewal adds a year on top.`
                : "You buy, they learn. Takes about a minute. Your student gets a sign-in link right after you pay. No app, no password."}
            </p>
            <ul className="sparkle-list flex max-w-md flex-col gap-2 text-[1.02rem]">
              <li>Self-paced lessons in math, grammar, reading and test strategy</li>
              <li>4 full-length practice tests for each test you buy, with practice score estimates on the 400–1600 (SAT) and 1–36 (ACT) scales. Not official scores.</li>
              <li>{ACCESS_DAYS / 365 === 1 ? "One year" : `${ACCESS_DAYS} days`} of access, one-time payment, not a membership, no recurring fees</li>
              <li>You see their progress and practice test scores</li>
              <li>For students 13 and older</li>
              <li>{CHARITY.percent}% of proceeds goes to <a href={CHARITY.url} target="_blank" rel="noreferrer">{CHARITY.name}</a></li>
            </ul>
            {parent && !student && (
              <p className="text-sm">
                Signed in as {parent.email}. This adds a student to your <Link href="/family">family account</Link>.
              </p>
            )}
          </div>
          <section aria-labelledby="buy-title" className="card p-6 text-ink shadow-soft sm:p-9">
            <h2 id="buy-title" className="mb-6 text-[2.1rem] text-plum">
              {student ? `Renew for ${student.first}` : "Buy for my student"}
            </h2>
            {sp.canceled && (
              <p role="status" className="mb-5 rounded-[10px] border border-line bg-mist px-4 py-3 text-sm text-plum">
                Payment canceled. You have not been charged. You can try again below.
              </p>
            )}
            {stripeReady() ? (
              <BuyForm
                plan={plan}
                prices={Object.fromEntries(Object.entries(prices).map(([k, v]) => [k, money(v)])) as Record<Product, string>}
                stamp={formStamp()}
                parent={parent ? { email: parent.email, name: parent.name ?? "" } : null}
                student={student}
                year={new Date().getUTCFullYear()}
                charity={CHARITY}
              />
            ) : (
              <p className="text-muted">Checkout opens soon. Please check back, or <Link href="/contact">contact us</Link>.</p>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
