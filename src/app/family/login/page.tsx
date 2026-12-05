import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { currentParent } from "../parent";
import { ParentLogin } from "../forms";

export const metadata = { title: "STRATLEARN · Family sign-in" };
export const dynamic = "force-dynamic";

export default async function FamilyLogin() {
  if (await currentParent()) redirect("/family");
  return (
    <>
      <SiteHeader />
      <main id="main" className="on-dark flex-1">
        <div className="wrap grid items-start gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div className="flex flex-col gap-5">
            <p className="eyebrow">✦ For parents</p>
            <h1 className="text-[2.6rem] sm:text-6xl">Your <em>family</em> page.</h1>
            <p className="max-w-md text-lg">See your student&apos;s progress and practice test scores, help them sign in, and renew.</p>
            <p className="text-sm">Are you the student? <Link href="/">Sign in here</Link>.</p>
          </div>
          <section className="card p-6 text-ink shadow-soft sm:p-9">
            <ParentLogin />
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
