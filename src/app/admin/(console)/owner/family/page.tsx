import { supabaseAdmin } from "@/lib/supabase/admin";
import { requireOwner } from "../../../owner-actions";
import { PageHead } from "../../../ui";
import { CHARITY, PRODUCTS, SELLER, charityCents, money, sellerCents, type Product } from "@/lib/family";
import { CompForm } from "./comp-form";

export const metadata = { title: "STRATLEARN · Family sales" };
export const dynamic = "force-dynamic";

type Row = { id: string; paid_at: string | null; product: Product; amount_cents: number; status: string; parent_email: string };

/** Family (SAT/ACT prep) sales by month, with the 10% owed to the charity. Refunded orders count as $0. */
export default async function FamilySales() {
  await requireOwner();
  const { data, error } = await supabaseAdmin()
    .from("family_orders")
    .select("id, paid_at, product, amount_cents, status, parent_email")
    .in("status", ["fulfilled", "fulfilling", "refunded"])
    .order("paid_at", { ascending: false })
    .limit(5000);
  const rows = (data ?? []) as Row[];
  const paid = (r: Row) => (r.status === "refunded" ? 0 : r.amount_cents);
  // Free (complimentary) accounts are $0 orders: listed, but not sales.
  const sellerOf = (r: Row) => (r.paid_at && r.paid_at.slice(0, 10) >= SELLER.from ? sellerCents(paid(r)) : 0);
  const months = new Map<string, { sales: number; count: number; refunds: number; seller: number }>();
  for (const r of rows) {
    if (r.amount_cents === 0) continue;
    const m = (r.paid_at ?? "").slice(0, 7) || "unknown";
    const v = months.get(m) ?? { sales: 0, count: 0, refunds: 0, seller: 0 };
    v.sales += paid(r);
    v.seller += sellerOf(r);
    if (r.status === "refunded") v.refunds++;
    else v.count++;
    months.set(m, v);
  }
  const sellerTotal = rows.reduce((s, r) => s + sellerOf(r), 0);
  const total = rows.reduce((s, r) => s + paid(r), 0);
  const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");

  return (
    <>
      <PageHead eyebrow="★ STRATLEARN owner portal" title={<>Family <em>sales</em></>} />
      {error && <p className="text-error">Needs the family accounts database update first.</p>}
      <p className="mb-6 max-w-2xl">
        SAT and ACT prep bought by parents. {CHARITY.percent}% of proceeds goes to{" "}
        <a href={CHARITY.url} target="_blank" rel="noreferrer">{CHARITY.name}</a>. All time: {money(total)} in sales,{" "}
        <strong>{money(charityCents(total))}</strong> for the charity. {SELLER.name} gets {SELLER.percent}% of each sale after the
        charity&apos;s share (sales from {SELLER.from}): <strong>{money(sellerTotal)}</strong> so far. Stripe fees aren&apos;t taken out here.
      </p>
      <CompForm year={new Date().getUTCFullYear()} />
      <h2 className="mb-3 text-2xl">By month</h2>
      <table className="mb-10 w-full max-w-2xl text-left text-sm">
        <thead><tr><th className="py-2">Month</th><th>Sales</th><th>Refunded</th><th>Total paid</th><th>{CHARITY.percent}% to give</th><th>{SELLER.name.split(" ")[0]} ({SELLER.percent}%)</th></tr></thead>
        <tbody>
          {[...months].map(([m, v]) => (
            <tr key={m} className="border-t border-line">
              <td className="py-2">{m}</td><td>{v.count}</td><td>{v.refunds}</td><td>{money(v.sales)}</td><td><strong>{money(charityCents(v.sales))}</strong></td><td><strong>{money(v.seller)}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="mb-3 text-2xl">Orders</h2>
      <table className="w-full text-left text-sm">
        <thead><tr><th className="py-2">Paid</th><th>What</th><th>Parent</th><th>Amount</th><th>To charity</th><th>{SELLER.name.split(" ")[0]}</th><th>Status</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-line">
              <td className="py-2">{day(r.paid_at)}</td><td>{PRODUCTS[r.product]?.short}</td><td>{r.parent_email}</td>
              <td>{money(r.amount_cents)}</td><td>{money(charityCents(paid(r)))}</td><td>{money(sellerOf(r))}</td><td>{r.amount_cents === 0 ? "Free" : r.status === "refunded" ? "Refunded" : "Paid"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
