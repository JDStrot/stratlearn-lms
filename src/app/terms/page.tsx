import Link from "next/link";
import { DocPage, LEGAL } from "@/components/doc-page";

export const metadata = { title: "STRATLEARN · Terms of Service", robots: { index: false } };

export default function Terms() {
  return (
    <DocPage eyebrow="✦ Legal" title={<>Terms of <em>Service</em></>} updated={LEGAL.updated} draft>
      <p>
        These terms cover your use of the STRATLEARN learning platform at {LEGAL.site} (the &quot;Service&quot;), run by{" "}
        {LEGAL.company} (&quot;STRATLEARN&quot;, &quot;we&quot;, &quot;us&quot;). By signing in or using the Service you
        agree to them. If your employer signed a separate agreement with us, that agreement wins where the two differ.
      </p>

      <h2>Who uses the Service</h2>
      <ul>
        <li>
          <strong>Clients</strong> are the businesses that buy the Service for their teams. Their{" "}
          <strong>managers</strong> use the manager console.
        </li>
        <li>
          <strong>Learners</strong> are the workers a client adds so they can take training.
        </li>
        <li>
          <strong>Families</strong> are parents or legal guardians who buy SAT and ACT prep for their own student. The
          student is the learner. See <a href="#students-under-18">Students under 18</a>.
        </li>
      </ul>
      <p>
        Learners must be at least 13 years old. Learners under 18 who work for a client use the Service only because their
        employer added them, and the employer is responsible for any consent their state requires.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>Keep your PIN, password, QR badge and sign-in links to yourself. Tell your manager right away if someone else may have them.</li>
        <li>Take your own training. Letting someone else finish a course for you can make your training record invalid.</li>
        <li>Managers are responsible for the people they add, the information they enter, and turning off people who leave.</li>
      </ul>

      <h2>Acceptable use</h2>
      <p>Please don&apos;t:</p>
      <ul>
        <li>try to get into accounts, teams or data that aren&apos;t yours;</li>
        <li>copy, resell, share outside your team, or upload courses to another system without our written OK;</li>
        <li>send spam, harassment, or unlawful content through Contact Us, Ask a trainer, or any other form;</li>
        <li>overload, scan, or interfere with the Service.</li>
      </ul>
      <p>We may pause or close access that breaks these rules.</p>

      <h2>Courses and certificates</h2>
      <ul>
        <li>
          Courses, characters (including Lottie and friends), artwork and the platform belong to STRATLEARN or our
          licensors. Clients get a license to use them with their own team for as long as their plan is active.
        </li>
        <li>
          Courses are training, not legal, medical or professional advice. Each client is responsible for its own
          workplace safety and legal compliance, including choosing the right courses for its locations and roles, and
          for any site-specific training a regulator requires.
        </li>
        <li>
          Courses share general information for training only. Health and fitness courses are not medical advice and do
          not replace a doctor or other health professional; in an emergency, call 911. Courses about laws and workplace
          rules are not legal advice, and money courses are not financial or tax advice. Laws differ by state and city
          and change over time, and we can&apos;t promise every course matches every rule where you work. Some states only
          count training from a state-approved or certified provider for some topics (for example, mandated reporter
          credit in New York, Pennsylvania and Illinois, or DC harassment training for tipped workers); our courses are
          not state-approved unless the course says so. Follow your employer&apos;s policies, and check official sources (such
          as osha.gov or your state&apos;s website) or a qualified professional for your own situation. Courses with
          health, money, legal or safety content show a short &quot;Fine print&quot; note saying the same.
        </li>
        <li>
          Certificates show that a learner finished a course and passed its final check on the date shown. Anyone with a
          certificate code can check it on our verify page.
        </li>
        <li>
          Badges you share to social media are public pages that show your first name, the course and the date. You
          choose whether to share them.
        </li>
      </ul>

      <h2>Client content</h2>
      <p>
        Clients own the policies, documents, logos and learner information they add. They give us permission to store and
        show that content only to run the Service for them. Our{" "}
        <Link href="/client-agreement">client data agreement</Link> explains how we handle it.
      </p>

      <h2>Custom courses and AI tools</h2>
      <ul>
        <li>
          When a client orders a custom course, we build it from the materials the client sends us, such as policies,
          handbooks and procedures. We use AI tools to help draft it. Today that is Claude, made by Anthropic.
        </li>
        <li>
          We use AI tools only on business plans whose terms say the provider does not use our content to train its AI
          models.
        </li>
        <li>
          A person at STRATLEARN reviews and edits every custom course before we deliver it. The client reviews and
          approves it before assigning it to workers, and is responsible for making sure it matches its own policies and
          the law.
        </li>
        <li>
          Please do not put workers&apos; personal information (names, health details, ID numbers, disciplinary
          records) in materials you send us for custom courses. Use roles or made-up examples instead.
        </li>
        <li>
          The client owns its source materials and the content of its custom course that is specific to the client.
          STRATLEARN keeps its platform, characters (including Lottie and friends), artwork, templates and course
          designs, and licenses them to the client for use with its custom course.
        </li>
        <li>
          We use the client&apos;s materials only to build that client&apos;s courses, and delete our working copies
          within 90 days after the client approves the course, unless the client asks us to keep them for updates.
        </li>
      </ul>

      <h2 id="students-under-18">Students under 18 (SAT and ACT prep)</h2>
      <ul>
        <li>
          <strong>Who can buy.</strong> Only a parent or legal guardian who is 18 or older can buy SAT and ACT prep for a
          student. By buying, you confirm you are the student&apos;s parent or guardian, that the student is 13 or older,
          and that you give consent for them to use the Service under these terms and our{" "}
          <Link href="/privacy#students-under-18">Privacy Policy</Link>. We record that consent (the time, your email
          and the policy version).
        </li>
        <li>
          <strong>No students under 13.</strong> We don&apos;t sell to or knowingly collect information from children
          under 13. If we learn that a student is under 13, we delete their account and refund the purchase.
        </li>
        <li>
          <strong>Your responsibilities.</strong> You are responsible for your student&apos;s use of the Service and for
          keeping their sign-in link, QR code and PIN private. Your student must follow the acceptable use rules above.
        </li>
        <li>
          <strong>What you get.</strong> Access to the paths you bought (SAT, ACT or both) for one year from purchase, for
          one student. Access can&apos;t be moved to another student. Each purchase is a one-time payment, not a
          membership or subscription: there are no recurring fees, nothing renews or charges automatically, and access
          simply ends after one year. We email you before it ends; to keep going, you can buy another year (renewing
          before the year ends adds a year on top).
        </li>
        <li>
          <strong>No refunds.</strong> All purchases are final and are not refundable, except when a student turns out to
          be under 13 (see above) or where the law requires a refund. If a refund is made, it ends the access it paid for;
          your student&apos;s records stay until you delete them.
        </li>
        <li>
          <strong>Giving back.</strong> STRATLEARN gives 10% of proceeds (the amount paid, less refunds) from every SAT and
          ACT prep purchase to <a href="https://studentswithoutlimits.org" target="_blank" rel="noreferrer">Students Without Limits</a>{" "}
          (studentswithoutlimits.org). This is STRATLEARN&apos;s gift, not a donation by
          you, so it isn&apos;t tax-deductible for you. [Confirm with the charity and a lawyer before launch: written
          agreement and any state registration.]
        </li>
        <li>
          <strong>Your controls.</strong> On your family page you can see your student&apos;s progress, download their
          data, and delete their account at any time.
        </li>
        <li>
          <strong>Not affiliated.</strong> SAT is a trademark of the College Board and ACT is a trademark of ACT, Inc.
          Neither is affiliated with or endorses STRATLEARN. Practice questions are our own, and score estimates are
          estimates, not a promise of any score on the real test.
        </li>
        <li>
          <strong>Schools and tutoring centers</strong> that buy test prep for their students sign a separate order form.
          When a school buys, it controls the student records and is responsible for any parent consent the law requires
          (see the Privacy Policy, including FERPA).
        </li>
      </ul>

      <h2>Fees</h2>
      <p>
        Families pay the price shown at checkout (see <a href="#students-under-18">Students under 18</a>). Clients pay the
        fees in their order form or plan. Unless the order form says otherwise, fees are billed ahead of
        time, are not refundable for a term already started, and may change at renewal with 30 days&apos; notice. Seats
        can be moved from someone who left to someone new.
      </p>

      <h2>Availability and changes</h2>
      <p>
        We work to keep the Service running and secure, but it may sometimes be unavailable for maintenance or reasons
        outside our control. We may improve or change features and courses. We won&apos;t remove a course a client is
        using in the middle of a paid term without offering a replacement, and course updates never erase past
        completions or certificates.
      </p>

      <h2>Ending the Service</h2>
      <p>
        A client may stop at the end of its term. We may suspend access for unpaid fees or serious misuse after notice.
        When a client leaves, it can download its training records for 30 days, after which we delete them as described
        in the <Link href="/client-agreement">client data agreement</Link>.
      </p>

      <h2>Warranties and liability</h2>
      <p>
        Apart from what a signed client agreement promises, the Service is provided &quot;as is&quot;. To the extent the
        law allows, STRATLEARN is not liable for indirect or consequential losses, and our total liability for any claim
        is limited to the fees the client paid us in the 12 months before the claim.
      </p>

      <h2>General</h2>
      <ul>
        <li>These terms are governed by the laws of {LEGAL.state}, USA.</li>
        <li>We may update these terms. If a change is important we&apos;ll tell clients at least 30 days ahead.</li>
        <li>
          Questions? Use <Link href="/contact">Contact us</Link> or write to {LEGAL.company}, {LEGAL.address}.
        </li>
      </ul>
      <p>
        See also our <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </DocPage>
  );
}
