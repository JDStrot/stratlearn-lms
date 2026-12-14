-- SAT and ACT practice tests: keep the estimated scores (for example
-- Total 1250, Reading and Writing 620, Math 630) on the completion, so parents
-- see a score history. completions.score stays the percent of questions right.
alter table public.completions
  add column if not exists result jsonb;
