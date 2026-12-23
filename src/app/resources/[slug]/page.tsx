/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintSnapshot } from "@/app/admin/print-button";
import { RichText } from "@/components/rich-text";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { findGuide, guideMedia, pick } from "@/lib/guides";
import { resourceViewer } from "../viewer";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const hit = findGuide((await params).slug);
  if (!hit) return { title: "STRATLEARN · Resource center" };
  const es = (await searchParams).lang === "es";
  return { title: `${pick(hit.guide.title, es)} · STRATLEARN`, description: pick(hit.guide.intro, es), robots: { index: false } };
}

/** One how-to: the video on top, then the same steps in writing with pictures. */
export default async function GuidePage({ params, searchParams }: Props) {
  const hit = findGuide((await params).slug);
  if (!hit) notFound();
  const { guide, audience } = hit;
  const viewer = await resourceViewer((await searchParams).lang);
  const es = viewer.es && audience === "workers";
  const media = guideMedia(guide.slug, es);
  const home = audience === "managers" ? (viewer.who === "staff" ? "/admin/help" : "/resources?for=managers") : `/resources?for=workers${es ? "&lang=es" : ""}`;
  const title = pick(guide.title, es);
  const related = (guide.see ?? []).flatMap((slug) => findGuide(slug)?.guide ?? []);

  return (
    <>
      <SiteHeader es={es} />
      <main id="main" className="flex-1 bg-paper">
        <article className="wrap flex max-w-4xl flex-col gap-8 py-10 lg:py-12">
          <header className="flex flex-col gap-3">
            <p className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <Link href={home} className="label">← {es ? "Centro de recursos" : "Resource center"}</Link>
              {audience === "workers" && (
                <Link href={`/resources/${guide.slug}?lang=${es ? "en" : "es"}`}>{es ? "Read in English" : "Ver en español"}</Link>
              )}
            </p>
            <h1 className="text-[2.4rem] sm:text-5xl">{title}</h1>
            <p className="max-w-2xl text-lg text-muted">{pick(guide.intro, es)}</p>
            {guide.adminOnly && <p className="chip self-start">For owners and admins</p>}
          </header>

          {media && (
            <video
              controls
              playsInline
              preload="metadata"
              poster={media.poster}
              width={1600}
              height={900}
              aria-label={`Video: ${title}`}
              className="aspect-video h-auto w-full rounded-[18px] border border-line bg-mist shadow-soft print:hidden"
            >
              <source src={media.video} type="video/mp4" />
              {/* The steps are also written on the video itself, so captions start off. */}
              <track kind="captions" src={media.captions} srcLang={es ? "es" : "en"} label={es ? "Español" : "English"} />
            </video>
          )}

          <section aria-labelledby="steps">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 id="steps" className="text-3xl">{es ? "Paso a paso" : "Step by step"}</h2>
              <span className="print:hidden"><PrintSnapshot label={es ? "Imprimir" : "Print"} /></span>
            </div>
            <ol className="flex flex-col gap-6">
              {guide.steps.map((step, i) => (
                <li key={i} className="card break-inside-avoid overflow-hidden">
                  <div className="flex gap-4 p-5">
                    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-plum font-medium text-white">{i + 1}</span>
                    <div className="pt-1">
                      <p className="text-lg"><RichText text={pick(step.text, es)} /></p>
                      {step.note && <p className="mt-1 text-muted"><RichText text={pick(step.note, es)} /></p>}
                    </div>
                  </div>
                  {media && (
                    <img src={media.step(i + 1)} alt="" loading="lazy" className="h-auto w-full border-t border-line" width={1200} height={600} />
                  )}
                </li>
              ))}
            </ol>
          </section>

          {!!guide.tips?.length && (
            <section className="card break-inside-avoid bg-mist p-6">
              <h2 className="mb-3 text-3xl">{es ? "Bueno saber" : "Good to know"}</h2>
              <ul className="sparkle-list flex flex-col gap-2">
                {guide.tips.map((tip, i) => <li key={i}><RichText text={pick(tip, es)} /></li>)}
              </ul>
            </section>
          )}

          <footer className="flex flex-col gap-4 print:hidden">
            {related.length > 0 && (
              <>
                <h2 className="text-3xl">{es ? "Sigue con" : "Up next"}</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {related.map((g) => (
                    <li key={g.slug}>
                      <Link href={`/resources/${g.slug}${es ? "?lang=es" : ""}`} prefetch={false} className="card card-hover flex h-full items-center justify-between gap-3 p-4 font-medium text-ink no-underline">
                        {pick(g.title, es)} <span aria-hidden="true" className="text-violet">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="text-muted">
              {es ? "¿No te sirvió? " : "Didn't help? "}
              <Link href="/contact">{es ? "Envíanos un mensaje" : "Send us a message"}</Link>.
            </p>
          </footer>
        </article>
      </main>
      <SiteFooter es={es} />
    </>
  );
}
