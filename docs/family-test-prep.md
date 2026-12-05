# Family accounts: SAT and ACT prep for parents to buy

Parents buy, students learn. Prices: SAT $99, ACT $99, both $149 (adding the
second test later is $50, so both still come to $149). One-time payment,
1 year of access, no auto-renewal. 10% of proceeds goes to Students Without
Limits (swolremote.org).

## How it works

1. The website's buttons link to the order page here:
   `https://learn.stratlearn.co/family/buy?plan=sat` (or `act`, `both`).
2. The parent fills one short form: their name and email, the student's first
   name, last name or initial, birth year, optional email, and a consent
   checkbox. Students under 13 are stopped before payment (COPPA).
3. Stripe Checkout (card, Apple Pay, Google Pay).
4. After payment (the webhook, or the thank-you page, whichever is first):
   - a private Family team is made for the parent (first purchase only),
   - the student is added as a learner (username first.last, a PIN),
   - the SAT path, ACT path or both are assigned, ending in 1 year,
   - the parent gets a receipt with the sign-in link, team code, username and PIN,
   - the student (if an email was given) gets a sign-in link.
5. The thank-you page shows a QR code to scan on the student's phone.
6. The parent's page, `/family` (sign in with an emailed link): progress,
   practice test scores, new PIN, QR code, student email, renew or add a test,
   add another student, download the student's data, delete the student.
7. Owner portal > Family sales: sales by month and the 10% owed to the charity.

## Under-18 rules (every Family team)

13+ only (birth year); consent stored with time, parent email, IP and policy
version (`POLICY_VERSION` in `src/lib/family.ts`); minimal data; no public share
cards (badges, pearl ranks); certificate check page shows first name + last
initial; no Ask a trainer; no reminder, escalation or marketing emails; parent
can export and delete. A Stripe refund ends the access it paid for.

## Setup (once)

1. **Database:** run `supabase/migrations/20261205000002_family_accounts.sql`
   in the Supabase SQL editor (safe to run twice).
2. **Stripe webhook:** Stripe > Developers > Webhooks > Add endpoint.
   URL `https://learn.stratlearn.co/api/stripe/webhook`. Events:
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
   `checkout.session.expired`, `charge.refunded`. Copy the signing secret.
3. **Vercel env vars:** `STRIPE_SECRET_KEY` (Stripe > Developers > API keys)
   and `STRIPE_WEBHOOK_SECRET` (from step 2). Redeploy.
4. **Supabase redirect URLs:** Auth > URL Configuration must allow
   `https://learn.stratlearn.co/**` (it likely already does).
5. Optional: Stripe > Settings > Customer emails > "Successful payments" on,
   so parents also get Stripe's own receipt.

Test first with Stripe test keys (card 4242 4242 4242 4242).
