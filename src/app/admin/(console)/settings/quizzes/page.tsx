import Link from "next/link";
import { canManageTeam, requireStaff } from "@/lib/staff";
import { loadOrgSettings } from "@/lib/org-settings";
import { PageHead } from "../../../ui";
import { CertificateForm, QuizForm } from "../client-forms";
import { XP_RANKS } from "@/lib/xp-ranks";

export default async function Quizzes() {
  const s = await requireStaff();
  const admin = canManageTeam(s);
  const settings = await loadOrgSettings(s.org.id);
  const logoUrl = settings.certificate.logo_path ? `/api/org-logo/${s.org.id}?v=${encodeURIComponent(settings.certificate.logo_path)}` : null;

  return (
    <>
      <p className="mb-2"><Link href="/admin/settings" className="label">← Team settings</Link></p>
      <PageHead eyebrow="✦ Team settings" title={<>Quizzes, certificates &amp; <em>XP</em></>} />
      {!admin && <p className="mb-6 text-muted">Only owners and admins can change these settings.</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="mb-1 text-3xl">Passing <em>score</em></h2>
          <p className="mb-4 text-sm text-muted">
            If someone scores below this, the course asks them to try again. After the last try, it waits for a manager to give
            more tries on their page.
          </p>
          <QuizForm v={settings.quiz} disabled={!admin} />
        </section>
        <section className="card p-6">
          <h2 className="mb-1 text-3xl">Certificate <em>branding</em></h2>
          <p className="mb-4 text-sm text-muted">Your logo and signer appear on every certificate your team earns.</p>
          <CertificateForm v={settings.certificate} logoUrl={logoUrl} disabled={!admin} />
        </section>
        <section className="card p-6 lg:col-span-2">
          <h2 className="mb-1 text-3xl">XP &amp; <em>pearls</em></h2>
          <p className="mb-4 text-sm text-muted">
            Workers earn XP in every course: 10 for a right answer on the first try, 5 after a miss, 5 extra for 3 or more
            right in a row, and 10 for each finished lesson. XP adds up across all courses and unlocks pearls they can share:{" "}
            {XP_RANKS.map((r) => `${r.en} (${r.min.toLocaleString("en-US")})`).join(", ")}. XP is just for fun and motivation.
            It never changes scores, passing or certificates.
          </p>
          <p className="text-sm">
            Want a team XP leaderboard? Turn on <b>XP leaderboard</b> under{" "}
            <Link href="/admin/settings#dashboard">Team settings, Dashboard</Link>.
          </p>
        </section>
      </div>
    </>
  );
}
