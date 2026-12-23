import Link from "next/link";
import { cookies } from "next/headers";
import { Logo } from "./logo";
import { readSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { logout } from "@/app/actions";
import { staffSignOut } from "@/app/admin/actions";

type Who = { kind: "learner"; kiosk: boolean } | { kind: "staff" } | null;

/** Who is signed in on this browser: a learner (PIN, QR, email...), a manager, or nobody. */
export async function whoIsSignedIn(): Promise<Who> {
  const learner = await readSession();
  if (learner) return { kind: "learner", kiosk: !!learner.kiosk };
  // Only ask Supabase when a manager sign-in cookie is present.
  const hasStaffCookie = (await cookies()).getAll().some((c) => c.name.startsWith("sb-"));
  if (!hasStaffCookie || !process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  try {
    const { data } = await (await supabaseServer()).auth.getUser();
    return data.user ? { kind: "staff" } : null;
  } catch {
    return null;
  }
}

const link = "inline-flex min-h-[44px] items-center rounded-full px-3 text-plum no-underline hover:text-violet";

/**
 * The LMS's own header: logo, a couple of learning links, and one button in
 * the same spot that says Sign in or Sign out depending on who is signed in.
 * Signed-in learners also get a plain "Settings" link (no pill) next to it.
 * `extra` adds a page-specific link.
 */
export async function SiteHeader({ es = false, extra }: { es?: boolean; extra?: React.ReactNode }) {
  const who = await whoIsSignedIn();
  const home = who?.kind === "learner" ? "/learn" : who?.kind === "staff" ? "/admin" : "/";

  const resources = who?.kind === "staff" ? "/admin/help" : es ? "/resources?lang=es" : "/resources";

  let button: React.ReactNode;
  if (who?.kind === "learner" && who.kiosk) {
    button = (
      <form action="/tablet/done" method="post">
        <button className="btn btn-primary btn-sm">{es ? "Terminé" : "I'm done"}</button>
      </form>
    );
  } else if (who) {
    button = (
      <form action={who.kind === "learner" ? logout : staffSignOut}>
        <button className="btn btn-primary btn-sm">{es ? "Salir" : "Sign out"}</button>
      </form>
    );
  } else {
    button = (
      <Link href="/" className="btn btn-primary btn-sm">
        {es ? "Entrar" : "Sign in"}
      </Link>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur print:hidden">
      <div className="wrap flex min-h-[72px] items-center justify-between gap-2 sm:gap-3">
        <Link href={home} aria-label={es ? "STRATLEARN Learning, inicio" : "STRATLEARN Learning, home"} className="flex shrink-0 items-center gap-2 no-underline">
          <Logo />
          <span className="label hidden rounded-full bg-mist px-2.5 py-1 text-[0.7rem] text-plum sm:inline">
            {es ? "Aprendizaje" : "Learning"}
          </span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          <ul className="label hidden items-center gap-1 md:flex">
            {who?.kind === "learner" && (
              <li>
                <Link href="/learn" className={link}>{es ? "Mis cursos" : "My learning"}</Link>
              </li>
            )}
            {who?.kind === "staff" && (
              <li>
                <Link href="/admin" className={link}>Manager console</Link>
              </li>
            )}
            <li>
              <Link href={resources} className={link}>{es ? "Centro de recursos" : "Resource center"}</Link>
            </li>
            {!(who?.kind === "learner" && who.kiosk) && (
              <li>
                <Link href="/contact" className={link}>{es ? "Contáctanos" : "Contact us"}</Link>
              </li>
            )}
          </ul>
          {/* Phones hide the text links above, so help gets its own button. */}
          <Link
            href={resources}
            aria-label={es ? "Centro de recursos" : "Resource center"}
            className={`${link} min-w-[44px] justify-center !px-2 md:hidden`}
          >
            <HelpIcon />
          </Link>
          {who?.kind === "learner" && !who.kiosk && (
            <Link
              href="/learn/settings"
              aria-label={es ? "Ajustes" : "Settings"}
              className={`${link} label gap-1.5 max-sm:min-w-[44px] max-sm:justify-center max-sm:px-2`}
            >
              <GearIcon />
              <span className="hidden sm:inline">{es ? "Ajustes" : "Settings"}</span>
            </Link>
          )}
          {extra}
          {button}
        </nav>
      </div>
    </header>
  );
}

function HelpIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4M12 17.5h.01" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
