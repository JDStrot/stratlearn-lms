import { requireStaff } from "@/lib/staff";
import { signedInWithoutPassword } from "@/lib/sign-in-method";
import { PageHead } from "../../ui";
import { ChangePassword } from "./form";

export default async function Account() {
  const s = await requireStaff();
  return (
    <>
      <PageHead eyebrow="✦ Just for you" title={<>My <em>account</em></>} />
      <section className="card max-w-xl p-6">
        <h2 className="mb-1 text-3xl">Change <em>password</em></h2>
        <p className="mb-4 text-sm text-muted">
          You sign in as <b className="break-words text-plum">{s.email}</b>. If you also take courses with this email, the new password works there too.
        </p>
        <ChangePassword email={s.email} askCurrent={!(await signedInWithoutPassword())} />
      </section>
    </>
  );
}
