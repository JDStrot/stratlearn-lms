-- Family accounts: show the student's first PIN on the thank-you page (2026-12-06).
-- PINs are stored only as a hash, so when the Stripe webhook sets up the
-- account before the parent reaches the thank-you page, that page had no PIN
-- to show. The first PIN is kept here for 24 hours so the thank-you page and
-- its "Email these to me" button can use it; the daily job then clears it.
-- Add-only. Safe to run more than once. The app works before this runs (the
-- thank-you page then points to the PIN in the parent's email instead).
alter table public.family_orders
  add column if not exists starter_pin text;
