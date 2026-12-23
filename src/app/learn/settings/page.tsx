import Link from "next/link";
import { requireLearner } from "@/lib/learner";
import { readSession } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LocalDate } from "@/components/local-date";
import { logout } from "@/app/actions";
import { removePasskey, setLanguage } from "./actions";
import { AddPasskey, EmailPasswordForm } from "./forms";

export const metadata = { title: "STRATLEARN · Settings" };

/**
 * Learner Settings: who you are, language, ways to sign in, your
 * certificates, help, and sign out. Kept short for frontline workers.
 */
export default async function Settings() {
  const learner = await requireLearner();
  const session = await readSession();
  const es = learner.preferred_language === "es";
  const db = supabaseAdmin();
  const [{ data: me }, { data: keys }, { data: certs }] = await Promise.all([
    db.from("learners").select("email, username, organizations(join_code, name), job_roles(name), locations(name)").eq("id", learner.id).single(),
    db.from("learner_passkeys").select("id, device_name, created_at").eq("learner_id", learner.id).order("created_at"),
    db
      .from("certificates")
      .select("id, verify_code, issued_at, courses(title, title_es)")
      .eq("learner_id", learner.id)
      .order("issued_at", { ascending: false }),
  ]);
  const team = me?.organizations as unknown as { join_code: string; name: string } | null;
  const joinCode = team?.join_code;
  const role = (me?.job_roles as unknown as { name: string } | null)?.name;
  const place = (me?.locations as unknown as { name: string } | null)?.name;
  // Newest certificate per course only (retraining can issue several).
  const seen = new Set<string>();
  const myCerts = (certs ?? [])
    .map((c) => ({ ...c, course: c.courses as unknown as { title: string; title_es: string | null } | null }))
    .filter((c) => {
      const t = c.course?.title ?? c.id;
      if (seen.has(t)) return false;
      seen.add(t);
      return true;
    });
  const kiosk = !!session?.kiosk;

  return (
    <>
      <SiteHeader es={es} />
      <main id="main" className="flex-1 bg-paper">
        <div className="wrap flex max-w-3xl flex-col gap-6 py-12">
          <p><Link href="/learn" className="label">← {es ? "Mis cursos" : "My courses"}</Link></p>
          <div>
            <p className="eyebrow">✦ {es ? "Ajustes" : "Settings"}</p>
            <h1 className="mt-2 text-5xl">{es ? <>Hola, <em>{learner.display_name.split(" ")[0]}</em></> : <>Hi, <em>{learner.display_name.split(" ")[0]}</em></>}</h1>
          </div>

          <section className="card p-6">
            <h2 className="mb-3 text-3xl">{es ? "Tú" : "You"}</h2>
            <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
              <dt className="label text-muted">{es ? "Nombre" : "Name"}</dt>
              <dd className="font-medium text-ink">{learner.display_name}</dd>
              <dt className="label text-muted">{es ? "Equipo" : "Team"}</dt>
              <dd className="font-medium text-ink">{team?.name}</dd>
              {(role || place) && (
                <>
                  <dt className="label text-muted">{es ? "Puesto" : "Job"}</dt>
                  <dd className="font-medium text-ink">{[role, place].filter(Boolean).join(" · ")}</dd>
                </>
              )}
            </dl>
            <p className="mt-3 text-sm text-muted">
              {es ? "¿Algo está mal? Tu gerente lo puede corregir." : "Something wrong? Your manager can fix it."}
            </p>
          </section>

          <section className="card p-6">
            <h2 className="mb-4 text-3xl">{es ? "Idioma" : "Language"}</h2>
            <form action={setLanguage} className="flex gap-3">
              <button name="lang" value="en" className={`btn btn-sm ${es ? "btn-ghost" : "btn-primary"}`}>English</button>
              <button name="lang" value="es" className={`btn btn-sm ${es ? "btn-primary" : "btn-ghost"}`}>Español</button>
            </form>
          </section>

          <section className="card p-6">
            <h2 className="mb-2 text-3xl">{es ? "Tu PIN" : "Your PIN"}</h2>
            <p className="text-muted">
              {es ? "Código de equipo" : "Team code"} <b className="text-plum">{joinCode}</b> · {es ? "usuario" : "username"}{" "}
              <b className="text-plum">{me?.username}</b>.{" "}
              {es ? "¿Olvidaste tu PIN? Pídele a tu gerente uno nuevo." : "Forgot your PIN? Your manager can give you a new one."}
            </p>
          </section>

          {kiosk ? (
            <p className="card bg-mist p-6 text-muted">
              {es ? "Esta es una tableta compartida. Configura tu acceso en tu propio teléfono." : "This is a shared tablet. Set up Face ID or email on your own phone."}
            </p>
          ) : (
            <>
              <section className="card p-6">
                <h2 className="mb-1 text-3xl">Face ID {es ? "o huella" : "or fingerprint"}</h2>
                <p className="mb-4 text-muted">
                  {es ? "Entra con un toque en este teléfono, sin PIN." : "Sign in on this phone with one touch, no PIN."}
                </p>
                {(keys ?? []).length > 0 && (
                  <ul className="mb-4 divide-y divide-line">
                    {(keys ?? []).map((k) => (
                      <li key={k.id} className="flex items-center justify-between gap-3 py-2">
                        <span>{k.device_name || (es ? "Este dispositivo" : "A device")}</span>
                        <form action={removePasskey}>
                          <input type="hidden" name="id" value={k.id} />
                          <button className="label text-error">{es ? "Quitar" : "Remove"}</button>
                        </form>
                      </li>
                    ))}
                  </ul>
                )}
                <AddPasskey es={es} />
              </section>

              <section className="card p-6">
                <h2 className="mb-1 text-3xl">{es ? "Correo y contraseña" : "Email + password"}</h2>
                <p className="mb-4 text-muted">
                  {es ? "Opcional. Para entrar con tu correo en cualquier dispositivo." : "Optional. Sign in with your email on any device."}
                </p>
                <EmailPasswordForm email={me?.email ?? ""} es={es} />
              </section>
            </>
          )}

          <section className="card p-6">
            <h2 className="mb-1 text-3xl">{es ? "Mis certificados" : "My certificates"}</h2>
            {myCerts.length === 0 ? (
              <p className="text-muted">{es ? "Termina un curso para ganar tu primer certificado." : "Finish a course to earn your first certificate."}</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {myCerts.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                    <span>
                      <span className="block font-medium text-ink">{(es && c.course?.title_es) || c.course?.title}</span>
                      <span className="text-sm text-muted">
                        <LocalDate iso={c.issued_at} lang={es ? "es" : "en"} opts={{ month: "short", day: "numeric", year: "numeric" }} />
                      </span>
                    </span>
                    <Link href={`/verify/${c.verify_code}`} className="chip shrink-0 no-underline hover:border-violet">
                      {es ? "Ver" : "View"}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card p-6">
            <h2 className="mb-1 text-3xl">{es ? "¿Necesitas ayuda?" : "Need help?"}</h2>
            <p className="mb-4 text-muted">
              {es ? "Mira cómo hacer algo, o cuéntanos de un problema o una idea." : "See how to do something, or tell us about a problem or an idea."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/resources" className="btn btn-ghost btn-sm">{es ? "Centro de recursos" : "Resource center"}</Link>
              <Link href="/contact" className="btn btn-ghost btn-sm">{es ? "Contáctanos" : "Contact us"}</Link>
            </div>
          </section>

          <form action={logout} className="pt-2">
            <button className="btn btn-primary w-full sm:w-auto">{es ? "Salir" : "Sign out"}</button>
          </form>
        </div>
      </main>
      <SiteFooter es={es} />
    </>
  );
}
