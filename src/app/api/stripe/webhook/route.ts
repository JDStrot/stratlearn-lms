import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { verifyWebhook, type CheckoutSession } from "@/lib/stripe";
import { fulfilOrder, refundOrder } from "@/lib/family";
import { reportError } from "@/lib/alerts";

/**
 * Stripe webhook: https://learn.stratlearn.co/api/stripe/webhook
 * Listens for:
 *   checkout.session.completed / checkout.session.async_payment_succeeded  -> set up the student's access
 *   checkout.session.expired                                              -> mark the order canceled
 *   charge.refunded (full refund)                                         -> end that order's access
 * Only orders made by /family/buy are touched (metadata.kind = family_test_prep).
 * Any other Stripe activity (invoices for business clients) is ignored.
 */
type Charge = { payment_intent: string | null; amount: number; amount_refunded: number; refunded: boolean; metadata?: Record<string, string> };
type Event = { id: string; type: string; data: { object: unknown } };

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const event = verifyWebhook<Event>(raw, req.headers.get("stripe-signature"));
  if (!event) return NextResponse.json({ error: "bad signature" }, { status: 400 });

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const s = event.data.object as CheckoutSession;
        if (s.metadata?.kind !== "family_test_prep" || s.payment_status !== "paid") break;
        const orderId = s.metadata.order_id ?? s.client_reference_id;
        if (!orderId) break;
        const res = await fulfilOrder(orderId, s.payment_intent);
        // The thank-you page is doing it right now: ask Stripe to send this again shortly.
        if (res.state === "busy") return NextResponse.json({ retry: true }, { status: 409 });
        break;
      }
      case "checkout.session.expired": {
        const s = event.data.object as CheckoutSession;
        if (s.metadata?.kind !== "family_test_prep") break;
        await supabaseAdmin().from("family_orders").update({ status: "canceled" }).eq("stripe_session_id", s.id).eq("status", "pending");
        break;
      }
      case "charge.refunded": {
        const c = event.data.object as Charge;
        // Only family orders carry this payment id, so business invoices are never touched.
        if (!c.payment_intent) break;
        if (c.refunded || c.amount_refunded >= c.amount) await refundOrder(c.payment_intent);
        break;
      }
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("stripe webhook", event.type, message);
    await reportError({ source: "server", message: `Stripe ${event.type} failed: ${message}`, path: "/api/stripe/webhook" }).catch(() => {});
    // Stripe retries for up to 3 days.
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
