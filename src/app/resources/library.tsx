"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import { RichText } from "@/components/rich-text";

export type LibraryGuide = {
  slug: string;
  group: string;
  title: string;
  intro: string;
  /** Everything searchable: steps, tips and extra words. */
  text: string;
  adminOnly: boolean;
  poster: string | null;
  length: string | null;
};
export type LibraryFaq = { group: string; q: string; a: string; see: { slug: string; title: string }[] };

/** "Contraseña" -> "contrasena", so accents and capitals don't matter in search. */
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Search box, jump links, guide cards by group, and the FAQs under them. */
export function Library({
  groups,
  guides,
  faqs,
  es = false,
}: {
  groups: { id: string; name: string }[];
  guides: LibraryGuide[];
  faqs: LibraryFaq[];
  es?: boolean;
}) {
  const [q, setQ] = useState("");
  const words = plain(q).split(/\s+/).filter(Boolean);
  const hit = (s: string) => {
    const t = plain(s);
    return words.every((w) => t.includes(w));
  };
  const shown = guides.filter((g) => hit(`${g.title} ${g.intro} ${g.text}`));
  // Title matches first while searching.
  if (words.length) shown.sort((a, b) => Number(hit(b.title)) - Number(hit(a.title)));
  const shownFaqs = faqs.filter((f) => hit(`${f.q} ${f.a}`));
  const href = (slug: string) => `/resources/${slug}${es ? "?lang=es" : ""}`;

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="label text-plum">{es ? "¿Qué necesitas hacer?" : "What do you need to do?"}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={es ? "Busca, por ejemplo: PIN" : "Search, like: PIN or certificate"}
            className="field max-w-2xl !bg-white"
          />
        </label>
        {!words.length && (
          <nav aria-label={es ? "Temas" : "Topics"}>
            <ul className="flex flex-wrap gap-2">
              {groups.map((g) => (
                <li key={g.id}><a href={`#${g.id}`} className="chip min-h-[44px] no-underline hover:border-violet">{g.name}</a></li>
              ))}
              <li><a href="#faqs" className="chip min-h-[44px] no-underline hover:border-violet">{es ? "Preguntas frecuentes" : "FAQs"}</a></li>
            </ul>
          </nav>
        )}
      </div>

      {words.length > 0 ? (
        shown.length > 0 && (
          <section>
            <h2 className="mb-5 text-3xl">{es ? "Guías" : "Guides"}</h2>
            <Cards list={shown} href={href} es={es} />
          </section>
        )
      ) : (
        groups.map((g) => (
          <section key={g.id} id={g.id} className="scroll-mt-28">
            <h2 className="mb-5 text-3xl">{g.name}</h2>
            <Cards list={shown.filter((x) => x.group === g.id)} href={href} es={es} />
          </section>
        ))
      )}

      {shownFaqs.length > 0 && (
        <section id="faqs" className="scroll-mt-28">
          <h2 className="mb-5 text-3xl">{es ? "Preguntas frecuentes" : "Frequently asked questions"}</h2>
          <div className="grid items-start gap-3 lg:grid-cols-2">
            {shownFaqs.map((f) => (
              <details key={f.q} className="card p-4">
                <summary className="cursor-pointer font-medium text-ink">{f.q}</summary>
                <p className="mt-2"><RichText text={f.a} /></p>
                {f.see.length > 0 && (
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {f.see.map((s) => <Link key={s.slug} href={href(s.slug)}>{s.title}</Link>)}
                  </p>
                )}
              </details>
            ))}
          </div>
        </section>
      )}

      {words.length > 0 && !shown.length && !shownFaqs.length && (
        <p role="status" className="card p-6 text-muted">
          {es ? "No encontramos nada. Prueba otra palabra o " : "Nothing found. Try another word, or "}
          <Link href="/contact">{es ? "escríbenos" : "send us a message"}</Link>.
        </p>
      )}
    </div>
  );
}

function Cards({ list, href, es }: { list: LibraryGuide[]; href: (slug: string) => string; es: boolean }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((g) => (
        <li key={g.slug}>
          <Link href={href(g.slug)} prefetch={false} className="card card-hover flex h-full flex-col overflow-hidden text-ink no-underline">
            {g.poster && (
              <span className="relative block aspect-video border-b border-line bg-mist">
                <img src={g.poster} alt="" width={800} height={450} loading="lazy" className="absolute inset-0 size-full object-cover" />
                <span className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-full bg-plum px-2.5 py-1 text-xs font-medium text-white">
                  <svg aria-hidden="true" width="9" height="10" viewBox="0 0 9 10" fill="currentColor"><path d="M0 0l9 5-9 5z" /></svg>
                  {g.length}
                </span>
              </span>
            )}
            <span className="flex flex-1 flex-col gap-1.5 p-4">
              <span className="font-medium leading-snug">{g.title}</span>
              <span className="text-sm text-muted">{g.intro}</span>
              {g.adminOnly && <span className="chip mt-auto self-start">{es ? "Dueños y administradores" : "Owners and admins"}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
