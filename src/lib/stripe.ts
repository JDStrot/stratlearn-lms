import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * A small Stripe client (plain fetch, no extra package). Needs these in Vercel:
 *   STRIPE_SECRET_KEY      Stripe > Developers > API keys > Secret key (sk_live_...)
 *   STRIPE_WEBHOOK_SECRET  Stripe > Developers > Webhooks > this endpoint > Signing secret (whsec_...)
 */
export function stripeReady() {
  return !!process.env.STRIPE_SECRET_KEY;
}

/** Turns {a: {b: 1}, c: [x]} into Stripe's a[b]=1&c[0]=x form body. */
function formBody(obj: Record<string, unknown>): URLSearchParams {
  const out = new URLSearchParams();
  const walk = (value: unknown, key: string) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${key}[${i}]`));
    else if (typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, key ? `${key}[${k}]` : k);
    else out.append(key, String(value));
  };
  walk(obj, "");
  return out;
}

async function stripe<T>(method: "GET" | "POST", path: string, body?: Record<string, unknown>, idempotencyKey?: string): Promise<T> {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: {
      authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      ...(body ? { "content-type": "application/x-www-form-urlencoded" } : {}),
      ...(idempotencyKey ? { "idempotency-key": idempotencyKey } : {}),
    },
    body: body ? formBody(body) : undefined,
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (!res.ok) throw new Error(`Stripe ${path}: ${json.error?.message ?? res.status}`);
  return json;
}

export type CheckoutSession = {
  id: string;
  url: string | null;
  payment_status: "paid" | "unpaid" | "no_payment_required";
  status: "open" | "complete" | "expired";
  amount_total: number | null;
  payment_intent: string | null;
  client_reference_id: string | null;
  metadata: Record<string, string>;
};

export function createCheckoutSession(params: Record<string, unknown>, idempotencyKey: string) {
  return stripe<CheckoutSession>("POST", "checkout/sessions", params, idempotencyKey);
}

export function getCheckoutSession(id: string) {
  return stripe<CheckoutSession>("GET", `checkout/sessions/${encodeURIComponent(id)}`);
}

/**
 * Checks the Stripe-Signature header on a webhook (t=...,v1=...). Returns the
 * parsed event, or null when the signature is wrong or more than 5 minutes old.
 */
export function verifyWebhook<T>(raw: string, header: string | null): T | null {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !header) return null;
  const parts = header.split(",").map((p) => p.split("="));
  const t = parts.find(([k]) => k === "t")?.[1];
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !sigs.length) return null;
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return null;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex"));
  const ok = sigs.some((s) => {
    const given = Buffer.from(s);
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
  if (!ok) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
