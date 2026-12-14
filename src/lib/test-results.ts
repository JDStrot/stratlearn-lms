/**
 * SAT and ACT practice test results, as the practice test page sends them with
 * "stratlearn:complete" and as they are kept on completions.result.
 * boxes: [label, value] pairs, total first, e.g.
 *   [["Total", "1250"], ["Reading and Writing", "620"], ["Math", "630"]]
 */
export type TestResult = { kind: "sat" | "act"; boxes: [string, string][]; right?: number; questions?: number };

export const isPracticeTest = (slug: string) => /^prep-(sat|act)-practice-test-\d+$/.test(slug);

/** Keeps only the known fields, in the known shapes, with short strings. Anything else gives null. */
export function cleanTestResult(x: unknown): TestResult | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  if (o.kind !== "sat" && o.kind !== "act") return null;
  if (!Array.isArray(o.boxes)) return null;
  const boxes = o.boxes
    .slice(0, 8)
    .filter((b): b is [unknown, unknown] => Array.isArray(b) && b.length >= 2)
    .map((b) => [String(b[0]).slice(0, 40), String(b[1]).slice(0, 12)] as [string, string]);
  if (!boxes.length) return null;
  const int = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 1000 ? v : undefined);
  return { kind: o.kind, boxes, right: int(o.right), questions: int(o.questions) };
}
