import { redirect } from "next/navigation";

/** The old Help page. Its answers now live in the Resource center. */
export default async function Help({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  redirect(`/resources?for=workers${lang === "es" || lang === "en" ? `&lang=${lang}` : ""}`);
}
