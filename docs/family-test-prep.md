# Family accounts: SAT and ACT prep for parents to buy

Parents buy, students learn. Prices (Jesse, 2026-12-10): SAT $149, ACT $149,
both $249 (adding the second test later is $100, so both still come to $249).
Each path has 4 full-length practice tests (was $99 / $149 with 2 tests each). One-time purchase, not a
membership: 1 year of access, no recurring fees, nothing charged automatically.
No refunds (Jesse, 2026-12-06), except a student found to be under 13 or where
the law requires. 10% of proceeds goes to [Students Without
Limits](https://studentswithoutlimits.org).

## How it works

1. The website's buttons link to the order page here:
   `https://learn.stratlearn.co/family/buy?plan=sat` (or `act`, `both`).
   The sales page is https://stratlearn.co/test-prep (site repo, `src/pages/test-prep.astro`).
2. The parent fills one short form: their name and email, the student's first
   name, last initial, birth year, optional email, and a consent
   checkbox. Students under 13 are stopped before payment (COPPA).
3. Stripe Checkout (card, Apple Pay, Google Pay).
4. After payment (the webhook, or the thank-you page, whichever is first):
   - a private Family team is made for the parent (first purchase only),
   - the student is added as a learner (username first.last, a PIN),
   - the SAT path, ACT path or both are assigned, ending in 1 year,
   - the parent gets a receipt with the sign-in link, team code, username and PIN,
   - the student (if an email was given) gets a sign-in link.
5. The thank-you page says "You're all set." With a student email, it says a
   sign-in link was sent to them. Without one, it shows a QR code and the 4-digit
   PIN to hand the student, plus an "Email these to me" button (sends the link,
   team code, name and PIN to the parent's email only). The first PIN is kept
   for 24 hours for this (`family_orders.starter_pin`), then the daily job clears it.
   Stripe gets the order id, plan, student first name and last initial as
   metadata; the student's email and birth year stay in the order record.
6. The parent's page, `/family` (sign in with an emailed link): progress,
   practice test scores, new PIN, QR code, student email, renew or add a test,
   add another student, download the student's data, delete the student.
7. Access ends by itself after a year (assignments.expires_at). The daily job
   emails the parent (never the student) about 30 days before, and again when
   it ends, with a link to the family page to buy another year.
8. Owner portal > Family sales: sales by month and the 10% owed to the charity.

## Under-18 rules (every Family team)

13+ only (birth year); consent stored with time, parent email, IP and policy
version (`POLICY_VERSION` in `src/lib/family.ts`); minimal data; no public share
cards (badges, pearl ranks); certificate check page shows first name + last
initial; no Ask a trainer; no reminder, escalation or marketing emails; parent
can export and delete. A Stripe refund ends the access it paid for.

## Setup (once)

1. **Database:** run `supabase/migrations/20261205000002_family_accounts.sql`
   and then `20261206000001_family_starter_pin.sql` in the Supabase SQL editor
   (both safe to run twice).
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
