import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Audience } from "@/lib/guides";
import { Library } from "./library";
import { libraryProps } from "./library-data";
import { resourceViewer } from "./viewer";

export const metadata = { title: "STRATLEARN · Resource center", description: "Short videos and step-by-step guides for STRATLEARN Learning.", robots: { index: false } };

/**
 * Resource center: how-to videos, step-by-step guides and FAQs.
 * Open to everyone (people who can't sign in need it most). Workers who are
 * signed in see only the worker side; managers start on theirs.
 */
export default async function Resources({ searchParams }: { searchParams: Promise<{ for?: string; lang?: string }> }) {
  const sp = await searchParams;
  const viewer = await resourceViewer(sp.lang);
  const audience: Audience = sp.for === "managers" || (viewer.who === "staff" && sp.for !== "workers") ? "managers" : "workers";
  // Manager guides are in English, like the manager console.
  const es = viewer.es && audience === "workers";
  const tabs: [Audience, string][] = [
    ["workers", es ? "Para trabajadores" : "For workers"],
    ["managers", es ? "Para gerentes" : "For managers"],
  ];

  return (
    <>
      <SiteHeader es={es} />
      <main id="main" className="flex-1 bg-paper">
        <section className="on-dark">
          <div className="wrap flex flex-col gap-4 py-10 lg:py-14">
            <p className="eyebrow">✦ {es ? "Centro de recursos" : "Resource center"}</p>
            <h1 className="text-[2.4rem] sm:text-6xl">{es ? <>¿Cómo te <em>ayudamos</em>?</> : <>How can we <em>help</em>?</>}</h1>
            <p className="max-w-xl text-lg">
              {es ? "Mira un video corto o sigue los pasos. Tú eliges." : "Watch a short video or follow the steps. Your choice."}
            </p>
            {viewer.who !== "learner" && (
              <nav aria-label={es ? "Elige una guía" : "Pick a side"} className="mt-2 grid w-full max-w-md grid-cols-2 gap-1.5 rounded-full bg-white/15 p-1.5">
                {tabs.map(([id, name]) => (
                  <Link
                    key={id}
                    href={`/resources?for=${id}${es ? "&lang=es" : ""}`}
                    aria-current={audience === id ? "page" : undefined}
                    className={`btn !min-h-[44px] !px-2 !py-0 !text-[0.75rem] ${audience === id ? "btn-light" : "!text-white"}`}
                  >
                    {name}
                  </Link>
                ))}
              </nav>
            )}
          </div>
        </section>
        <div className="wrap flex flex-col gap-8 py-10 lg:py-12">
          {audience === "workers" && (
            <p><Link href={`/resources?for=workers&lang=${es ? "en" : "es"}`}>{es ? "Read in English" : "Ver en español"}</Link></p>
          )}
          <Library key={`${audience}${es}`} {...libraryProps(audience, es)} />
          <StillStuck es={es} manager={audience === "managers"} />
        </div>
      </main>
      <SiteFooter es={es} />
    </>
  );
}

function StillStuck({ es, manager }: { es: boolean; manager: boolean }) {
  return (
    <section className="card flex flex-wrap items-center justify-between gap-4 bg-mist p-6">
      <div>
        <h2 className="text-3xl">{es ? "¿Todavía necesitas ayuda?" : "Still stuck?"}</h2>
        <p className="mt-1 text-muted">
          {es
            ? "Para tu PIN, gafete o cursos, tu gerente es más rápido. Para lo demás, escríbenos."
            : manager
              ? "Send us a message. We answer within one business day."
              : "For your PIN, badge or courses, your manager is fastest. For anything else, write to us."}
        </p>
      </div>
      <Link href="/contact" className="btn btn-primary btn-sm">{es ? "Contáctanos" : "Contact us"}</Link>
    </section>
  );
}
