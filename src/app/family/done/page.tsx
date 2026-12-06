/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import QRCode from "qrcode";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getCheckoutSession, stripeReady } from "@/lib/stripe";
import { CHARITY, PRODUCTS, charityCents, fulfilOrder, money, starterPin, studentAccess, testsOf, type FamilyOrder } from "@/lib/family";
import { EmailMeButton } from "./email-me";
import { siteOrigin } from "@/lib/origin";

export const metadata = { title: "STRATLEARN · You're all set", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Thank-you page after Stripe Checkout. Sets up access if the webhook hasn't yet. */
export default async function Done({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const id = (await searchParams).session_id ?? "";
  if (!stripeReady() || !/^cs_[A-Za-z0-9_]+$/.test(id)) return <Shell><Problem /></Shell>;

  let session;
  try {
    session = await getCheckoutSession(id);
  } catch {
    return <Shell><Problem /></Shell>;
  }
  const orderId = session.metadata?.order_id ?? session.client_reference_id;
  const db = supabaseAdmin();
  const { data: row } = await db.from("family_orders").select("*").eq("id", orderId ?? "").maybeSingle();
  const order = row as FamilyOrder | null;
  if (!order || order.stripe_session_id !== session.id) return <Shell><Problem /></Shell>;

  if (session.payment_status !== "paid") {
    return (
      <Shell refresh>
        <h1 className="text-[2.4rem] sm:text-5xl">Waiting for your payment…</h1>
        <p className="text-lg">This page updates by itself. If it takes more than a few minutes, check your email or contact us.</p>
      </Shell>
    );
  }

  const result = await fulfilOrder(order.id, session.payment_intent);
  if (result.state === "busy") {
    return (
      <Shell refresh>
        <h1 className="text-[2.4rem] sm:text-5xl">Setting things up…</h1>
        <p className="text-lg">Just a few seconds. This page updates by itself.</p>
      </Shell>
    );
  }
  if (result.state === "gone") return <Shell><Problem /></Shell>;

  const [{ data: student }, { data: org }, ends, { data: latest }] = await Promise.all([
    db.from("learners").select("display_name, username, email, qr_token").eq("id", result.learnerId).maybeSingle(),
    db.from("organizations").select("join_code").eq("id", result.orgId).maybeSingle(),
    studentAccess(result.learnerId),
    db.from("family_orders").select("*").eq("id", order.id).maybeSingle(),
  ]);
  if (!student || !org) return <Shell><Problem /></Shell>;
  const first = student.display_name.split(/\s+/)[0];
  const until = (d?: Date) => d?.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const isNew = !!order.student_first;
  // The sign-in QR and PIN show here only on the day of purchase; after that they live on the family page.
  const fresh = Date.now() - new Date(order.paid_at ?? order.created_at).getTime() < 86_400_000;
  // The PIN: from this request if it did the setup, else the copy kept for 24 hours (the webhook got here first).
  const pin = result.pin ?? starterPin((latest ?? order) as FamilyOrder);
  const link = `${await siteOrigin()}/q/${student.qr_token}`;
  // With a student email, they got a sign-in link; without one, the parent hands over a QR code and PIN.
  const handOver = isNew && !student.email;
  const qr = handOver && fresh ? await QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: "#2b1745" } }) : null;

  return (
    <Shell>
      <p className="eyebrow">✦ Payment received</p>
      <h1 className="text-[2.6rem] sm:text-6xl">You&apos;re all <em>set</em>.</h1>
      <p className="max-w-xl text-lg">
        {first}&apos;s {PRODUCTS[order.product].short} prep is ready.{" "}
        {testsOf(order.product).map((t) => `${t.toUpperCase()} access until ${until(ends[t])}.`).join(" ")} We emailed your
        receipt{isNew ? " and sign-in details" : ""} to {order.parent_email}.
      </p>

      {isNew && student.email && (
        <div className="card mt-4 flex flex-col gap-3 p-6 text-ink sm:p-8">
          <h2 className="text-2xl text-plum">How {first} signs in</h2>
          <p>
            We sent a sign-in link to <strong>{student.email}</strong>. {first} taps it to start. Next time, they go to{" "}
            <strong>learn.stratlearn.co</strong>, tap &quot;Email me a link&quot; and enter that email.
          </p>
        </div>
      )}

      {handOver && (
        <div className="card mt-4 grid gap-6 p-6 text-ink sm:grid-cols-[auto_1fr] sm:p-8">
          {qr && (
            <figure className="flex flex-col items-center gap-2">
              <img src={qr} alt={`Sign-in QR code for ${first}`} width={180} height={180} className="rounded-[12px] border border-line" />
              <figcaption className="text-center text-sm text-muted">Scan with {first}&apos;s phone camera</figcaption>
            </figure>
          )}
          <div className="flex flex-col gap-3">
            <h2 className="text-2xl text-plum">How {first} signs in</h2>
            <p>Scan the QR code with {first}&apos;s phone. It signs them in and keeps them signed in.</p>
            {pin ? (
              <p className="flex flex-wrap items-baseline gap-x-3">
                <span>{first}&apos;s PIN:</span>
                <strong className="text-3xl tracking-[0.3em] text-plum">{pin}</strong>
              </p>
            ) : (
              <p>{first}&apos;s PIN is in your receipt email.</p>
            )}
            <p className="text-[0.95rem]">
              On a computer, go to <strong>learn.stratlearn.co</strong> and enter team code <strong>{org.join_code}</strong>, name{" "}
              <strong>{student.username}</strong> and the PIN.
            </p>
            <EmailMeButton session={session.id} />
            <p className="text-sm text-muted">Keep the QR code and PIN private. You can make a new PIN any time on your family page.</p>
          </div>
        </div>
      )}

      <p className="text-[0.95rem]">
        ♥ Thank you: {money(charityCents(order.amount_cents))} of your purchase goes to{" "}
        <a href={CHARITY.url} target="_blank" rel="noreferrer">{CHARITY.name}</a>.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/family" className="btn btn-light">See progress on your family page</Link>
      </div>
      <p className="mt-2 text-sm">Sign in there with {order.parent_email}. We&apos;ll email you a link, no password.</p>
    </Shell>
  );
}

function Shell({ children, refresh = false }: { children: React.ReactNode; refresh?: boolean }) {
  return (
    <>
      {refresh && <meta httpEquiv="refresh" content="3" />}
      <SiteHeader />
      <main id="main" className="on-dark flex-1">
        <div className="wrap flex max-w-3xl flex-col gap-4 py-12 lg:py-20">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}

function Problem() {
  return (
    <>
      <h1 className="text-[2.4rem] sm:text-5xl">We couldn&apos;t find that order.</h1>
      <p className="text-lg">
        If you paid, don&apos;t worry: your receipt and sign-in details are on their way by email. Questions?{" "}
        <Link href="/contact">Contact us</Link>.
      </p>
    </>
  );
}
