import Link from "next/link";
import { DocPage, LEGAL } from "@/components/doc-page";
import { SUBPROCESSORS } from "../client-agreement/subprocessors";

export const metadata = { title: "STRATLEARN · Privacy Policy", robots: { index: false } };

export default function Privacy() {
  return (
    <DocPage eyebrow="✦ Legal" title={<>Privacy <em>Policy</em></>} updated={LEGAL.updated} draft>
      <p>
        This policy explains what information the STRATLEARN learning platform at {LEGAL.site} collects, why, and who
        can see it. It is run by {LEGAL.company}.
      </p>

      <h2>The short version</h2>
      <ul>
        <li>Your employer adds you so you can take training. Your employer controls your training information; we look after it for them.</li>
        <li>We collect only what training needs. We don&apos;t sell your information and we don&apos;t show ads.</li>
        <li>Your managers can see your training progress, scores and certificates. Other workers can&apos;t.</li>
      </ul>

      <h2>What we collect</h2>
      <table>
        <thead>
          <tr><th>Information</th><th>Why</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Name, sign-in name, job role, location, start date, language</td>
            <td>To sign you in, show the right courses, and keep your training record. Your employer enters these.</td>
          </tr>
          <tr>
            <td>PIN, password, QR badge, passkey</td>
            <td>To sign you in. PINs and passwords are stored scrambled (hashed), so nobody can read them, including us.</td>
          </tr>
          <tr>
            <td>Email or mobile number (only if you or your employer add one)</td>
            <td>For sign-in links, reminders and answers from a trainer.</td>
          </tr>
          <tr>
            <td>Course progress, final check scores, time spent, tries, completions, certificates, badges</td>
            <td>To save your place, give you a certificate, and show your employer who is trained.</td>
          </tr>
          <tr>
            <td>Questions you send to a trainer and messages you send through Contact us</td>
            <td>To answer them and improve the courses.</td>
          </tr>
          <tr>
            <td>Basic technical data: sign-in times, device and browser type, error logs</td>
            <td>To keep the Service secure and fix problems.</td>
          </tr>
        </tbody>
      </table>
      <p>
        We don&apos;t collect your location, contacts, photos, or anything from your camera or microphone. Courses may
        read text aloud using your device&apos;s own voice feature; nothing you say is recorded.
      </p>

      <h2>Cookies and saved progress</h2>
      <p>
        We use one sign-in cookie to keep you signed in, and your browser saves your place in a course so you can pick up
        where you left off. We don&apos;t use advertising or tracking cookies.
      </p>

      <h2>Who can see your information</h2>
      <ul>
        <li><strong>Your employer&apos;s managers</strong> see your training status, scores, tries, time spent and certificates, and any questions you send a trainer.</li>
        <li><strong>The trainer your employer chose</strong> sees questions you send them.</li>
        <li><strong>Anyone with your certificate code</strong> can check the certificate: your name, the course, your employer&apos;s name and the dates.</li>
        <li><strong>Anyone with a badge link you share</strong> sees your first name, the course and the date. No scores.</li>
        <li><strong>STRATLEARN staff</strong> see information only when needed to support your employer or run the Service.</li>
        <li><strong>Service providers</strong> that host the platform, send email, and help draft custom courses for us (listed below). They may use the information only to provide their service to us.</li>
        <li><strong>Authorities</strong>, if the law requires it.</li>
      </ul>

      <h2>AI tools</h2>
      <ul>
        <li>
          The learning platform does not send your training information, scores or questions to AI tools. Questions you
          send through Ask a trainer are answered by a person.
        </li>
        <li>
          If your employer orders a custom course, we use AI tools (today, Claude by Anthropic) to help turn your
          employer&apos;s policies and handbooks into a course. We ask employers not to include workers&apos; personal
          information in those materials.
        </li>
        <li>
          We use AI tools only on business plans whose terms say the provider does not use our content to train its AI
          models. A person at STRATLEARN reviews every custom course before it is delivered.
        </li>
      </ul>

      <h2>How long we keep it</h2>
      <p>
        Training records are kept while your employer uses the Service, because many safety and harassment laws require
        employers to keep proof of training for years. Your employer chooses how long. When an employer leaves
        STRATLEARN, we delete their records after giving them 30 days to download a copy.
      </p>

      <h2>Your choices and rights</h2>
      <p>
        You can ask to see, correct or delete your information. Because your employer controls your training record,
        we&apos;ll usually pass your request to them. Depending on where you live (for example California), you may have
        more rights, and we won&apos;t treat you differently for using them. To make a request, use{" "}
        <Link href="/contact">Contact us</Link> or ask your manager.
      </p>

      <h2>Security</h2>
      <p>
        Information is sent over encrypted connections and stored with access controls that keep each employer&apos;s
        data separate. Sign-ins lock after repeated wrong PINs. No system is perfect; if something goes wrong that
        affects your information, we will tell your employer quickly so you can be told as the law requires.
      </p>

      <h2>Children</h2>
      <p>
        The Service is not meant for children under 13, and we don&apos;t knowingly collect their information. If we
        learn we have, we delete it. Students 13 to 17 can use SAT and ACT prep with a parent&apos;s consent (below).
      </p>

      <h2 id="students-under-18">Students under 18 (SAT and ACT prep)</h2>
      <p>
        A parent or guardian buys SAT and ACT prep for their student and gives consent when they buy. We record that
        consent: the time, the parent&apos;s email, and the version of this policy. For these Family accounts:
      </p>
      <ul>
        <li>
          <strong>We collect as little as possible.</strong> From the parent: name, email, and payment confirmation (card
          details go straight to our payment processor, Stripe; we never see or store full card numbers). From the
          student: first name, last name or initial, birth year (to make sure they are 13 or older), an optional email,
          and their course progress, scores, time spent and certificates. We don&apos;t collect a student&apos;s phone
          number, address, photo, school or school ID.
        </li>
        <li>
          <strong>No ads, no selling, no sharing.</strong> We never sell or share student information, never use it for
          advertising or to build profiles, and have no ad trackers on learning pages. AI tools are never used on student
          information.
        </li>
        <li>
          <strong>No marketing to students.</strong> Students only get sign-in and course emails. Receipts and renewal
          notices go to the parent.
        </li>
        <li>
          <strong>Nothing public.</strong> Students can&apos;t post public share cards for badges or ranks, have no public
          profile, can&apos;t send messages to staff, and are never on a leaderboard outside their own family.
          Certificate check pages show only the student&apos;s first name and last initial.
        </li>
        <li>
          <strong>The parent is in control.</strong> On the family page, the parent can see their student&apos;s
          progress and scores, download all of the student&apos;s data, and delete the student&apos;s account at any time.
          Deleting removes it from the app right away and from backups within 30 days. We keep only the payment record
          (amount and date), which tax law requires, with the student&apos;s details removed.
        </li>
        <li>
          <strong>How long we keep it.</strong> While access is active, and for up to [2] years after it ends so a
          renewing student keeps their progress, unless the parent deletes it sooner.
        </li>
        <li>
          <strong>California and other state laws.</strong> We do not sell or share personal information of anyone, and
          we never do so for consumers under 16 (California Consumer Privacy Act). Parents and students in California and
          other states with privacy laws can ask to see, correct or delete their information using{" "}
          <Link href="/contact">Contact us</Link> or the family page, and we won&apos;t treat them differently for asking.
          California students under 18 can ask us to remove anything they posted, though students can&apos;t post
          anything public on the Service.
        </li>
        <li>
          <strong>When a school buys (FERPA).</strong> If a school or district buys test prep for its students, student
          records are education records under the Family Educational Rights and Privacy Act. We act as a &quot;school
          official&quot; under the school&apos;s direct control, use the records only to provide the Service to the
          school, don&apos;t re-disclose them, and return or delete them when the school asks or the contract ends.
          Parents of those students should make requests through the school.
        </li>
      </ul>

      <h2>Service providers we use</h2>
      <ul>
        {SUBPROCESSORS.map((s) => (
          <li key={s.name}><strong>{s.name}</strong>: {s.purpose}</li>
        ))}
      </ul>

      <h2>Changes and contact</h2>
      <p>
        If we make an important change, we&apos;ll update the date above and tell employers. Questions? Use{" "}
        <Link href="/contact">Contact us</Link> or write to {LEGAL.company}, {LEGAL.address}.
      </p>
    </DocPage>
  );
}
