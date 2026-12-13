import type { Metadata } from "next";
import { LegalPage, Section, List } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      intro={`These terms apply when you use the ${SITE.name} website and join any of our internship programs. By registering or applying, you agree to them. Please read them together with our Privacy Policy and Refund Policy.`}
    >
      <Section title="1. About our internships">
        <List
          items={[
            "Our internships are academic and learning-focused. They are short, guided programs with tasks, mentor feedback and a completion certificate.",
            "An internship with us is not employment. It does not create an employer–employee relationship, and we do not promise a job, placement, stipend or interview.",
            "Program details such as duration, tasks and fee are shown on each internship page and may be updated for future batches.",
          ]}
        />
      </Section>

      <Section title="2. Eligibility and accounts">
        <List
          items={[
            "You must be a student, or use the platform with a parent or guardian’s consent if you are under 18.",
            "Give accurate details when you register and keep your login private. You are responsible for activity on your account.",
            "One person should use one account. Do not share your account with others.",
          ]}
        />
      </Section>

      <Section title="3. Applying and approval">
        <p>
          Applying does not guarantee a seat. We review each application and may approve or reject it. Tasks are available
          only after your application is approved.
        </p>
      </Section>

      <Section title="4. Fees and payment">
        <p>
          The program fee is shown on each internship page (currently ₹{SITE.fee}). Follow the payment instructions on your
          dashboard and keep your transaction reference. Your payment is confirmed only after we verify it. Refunds are
          covered in our Refund Policy.
        </p>
      </Section>

      <Section title="5. Tasks, deadlines and reviews">
        <List
          items={[
            "Tasks are unlocked for you by a mentor or admin, each with its own deadline.",
            "You submit your work as a link (for example Google Drive or GitHub). Make sure the link is accessible to your mentor.",
            "Mentors review your work, give a score and written feedback, and may ask you to make changes and resubmit before the deadline.",
            "Scores and feedback are the mentor’s academic assessment of your work.",
          ]}
        />
      </Section>

      <Section title="6. Your work and originality">
        <List
          items={[
            "Submit only your own work. Copying, plagiarism or submitting work done by someone else may lead to rejection of the task or removal from the program.",
            "You keep ownership of the work you create. You allow us and your mentors to view, review and store your submissions for running the program and issuing certificates.",
            "Do not submit anything unlawful, offensive or that infringes someone else’s rights.",
          ]}
        />
      </Section>

      <Section title="7. Certificates">
        <p>
          A certificate is issued after you complete all tasks of the internship and they are reviewed, and meet any minimum
          standard communicated in the program. Each certificate has a unique ID. We may withdraw a certificate that was
          obtained through dishonest means.
        </p>
      </Section>

      <Section title="8. Acceptable use">
        <p>You agree not to:</p>
        <List
          items={[
            "misuse the platform, try to access other users’ data or interfere with its security;",
            "harass, abuse or mislead mentors, staff or other students;",
            "use the platform for any unlawful purpose.",
          ]}
        />
        <p>We may suspend or remove accounts that break these rules.</p>
      </Section>

      <Section title="9. Availability and liability">
        <p>
          We work to keep the platform available, but we do not guarantee uninterrupted service. To the extent allowed by
          law, we are not liable for indirect or consequential losses, and our total liability relating to a program is
          limited to the fee you paid for it.
        </p>
      </Section>

      <Section title="10. Changes">
        <p>
          We may update these terms or our programs. Changes apply from the date they are posted on this page. Continuing to
          use the platform means you accept the updated terms.
        </p>
      </Section>

      <Section title="11. Governing law">
        <p>
          These terms are governed by the laws of India. Courts at {SITE.jurisdiction} have jurisdiction over any dispute.
        </p>
      </Section>

      <Section title="12. Contact">
        <p>
          {SITE.name}
          <br />
          Email: {SITE.email}
          <br />
          Phone: {SITE.phone}
        </p>
      </Section>
    </LegalPage>
  );
}