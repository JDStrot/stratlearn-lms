import Link from "next/link";
import { Logo } from "@/components/logo";
import { requireStaff } from "@/lib/staff";
import { staffSignOut, switchTeam } from "../actions";
import { AdminNav } from "./nav";

export const metadata = { title: "STRATLEARN · Manager console" };

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const s = await requireStaff();
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur print:hidden">
        <div className="wrap flex min-h-[68px] flex-wrap items-center gap-x-4 gap-y-2 py-2">
          <Link href="/admin" aria-label="Manager console home" className="shrink-0 no-underline">
            <Logo />
          </Link>
          {/* Team: its own row under the logo on phones, beside the logo from sm up */}
          <div className="order-last flex w-full min-w-0 items-center sm:order-none sm:w-auto">
            {s.orgs.length > 1 ? (
              <form action={switchTeam} className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
                <label className="sr-only" htmlFor="team-pick">Team</label>
                <select id="team-pick" name="orgId" defaultValue={s.org.id} className="field !min-h-[40px] min-w-0 flex-1 !py-1 !text-sm sm:flex-none" >
                  {s.orgs.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
                <button className="btn btn-ghost btn-sm !min-h-[40px]">Open</button>
              </form>
            ) : (
              <span className="chip !block max-w-full truncate">{s.org.name}</span>
            )}
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-muted lg:inline">{s.email}</span>
            <Link href="/admin/account" aria-label="My account" className="label grid min-h-[44px] min-w-[44px] place-items-center text-plum no-underline hover:text-violet">
              <span className="hidden sm:inline">My account</span>
              <svg className="sm:hidden" aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" /><circle cx="12" cy="9.5" r="3.2" /><path d="M5.8 19.2c1-3 3.4-4.4 6.2-4.4s5.2 1.4 6.2 4.4" />
              </svg>
            </Link>
            <Link href="/contact" className="label hidden text-plum no-underline hover:text-violet sm:inline">Contact us</Link>
            <form action={staffSignOut}>
              <button className="btn btn-ghost btn-sm">Sign out</button>
            </form>
          </div>
        </div>
        <AdminNav owner={s.isPlatformAdmin} />
      </header>
      <main id="main" className="wrap flex-1 py-8 lg:py-10">{children}</main>
    </div>
  );
}
