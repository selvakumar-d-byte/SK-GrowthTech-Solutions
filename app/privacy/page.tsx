import type { Metadata } from "next";
import { LegalPage, Section, List } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={`${SITE.name} (“we”, “us”) runs internship programs for college students. This policy explains what personal data we collect, why we collect it, and the choices you have. We handle personal data in line with the Digital Personal Data Protection Act, 2023 and other applicable Indian law.`}
    >
      <Section title="1. Data we collect">
        <List
          items={[
            "Account details: full name, email address, phone number, college, course and year of study.",
            "Login data: your password is stored in a protected (hashed) form by our authentication provider. We cannot read it.",
            "Program activity: internships you apply to, application and payment status, task submissions (links and notes you provide), mentor feedback and scores.",
            "Payment details you provide for verification, such as a transaction reference. We do not store your card or bank login details.",
            "Technical data needed to keep you signed in, such as session cookies.",
          ]}
        />
      </Section>

      <Section title="2. Why we use your data">
        <List
          items={[
            "To create and manage your account and verify your email address.",
            "To process your application, verify payment and run the internship.",
            "To let mentors review your work and give feedback.",
            "To issue completion certificates and let others verify them.",
            "To send service messages such as verification, approval and task notifications.",
            "To keep the platform secure and prevent misuse.",
          ]}
        />
        <p>We do not sell your personal data and we do not use it for third-party advertising.</p>
      </Section>

      <Section title="3. Who can see your data">
        <List
          items={[
            "Admins of " + SITE.name + " can see all account and program data.",
            "Mentors can see your name and your tasks, submissions and progress for the internships they manage. Your contact details (phone, college, course, year) are shared with a mentor only when the admin has allowed it for that internship.",
            "Service providers who process data on our behalf, such as our database and authentication provider (Supabase), our hosting provider (Vercel) and, when enabled, our email delivery provider. They may process data outside India.",
            "Authorities, where the law requires us to share data.",
          ]}
        />
      </Section>

      <Section title="4. Certificates">
        <p>
          A certificate shows your name, the internship, the dates and a unique ID. Anyone who has the certificate ID or link
          can open the verification page, which confirms that the certificate is genuine.
        </p>
      </Section>

      <Section title="5. Cookies">
        <p>
          We use only essential cookies that keep you signed in and secure your session. We do not use advertising cookies.
        </p>
      </Section>

      <Section title="6. How long we keep data">
        <p>
          We keep your data while your account is active and for as long as needed to run the program, issue and verify
          certificates and meet legal obligations. You may ask us to delete your account at any time (see below).
        </p>
      </Section>

      <Section title="7. Your rights">
        <p>You can ask us to:</p>
        <List
          items={[
            "give you a summary of the personal data we hold about you;",
            "correct or update inaccurate data;",
            "delete your account and personal data, subject to records we must keep by law;",
            "withdraw your consent for further processing.",
          ]}
        />
        <p>Email us from your registered email address and we will respond within a reasonable time.</p>
      </Section>

      <Section title="8. Students under 18">
        <p>
          Our programs are meant for college students. If you are under 18, please use the platform only with the consent
          and supervision of a parent or guardian.
        </p>
      </Section>

      <Section title="9. Security">
        <p>
          We use access controls, encrypted connections and a managed authentication service to protect your data. No system
          is completely secure, so please keep your password private.
        </p>
      </Section>

      <Section title="10. Changes to this policy">
        <p>We may update this policy. The latest version is always on this page with its date.</p>
      </Section>

      <Section title="11. Contact">
        <p>
          For privacy questions or requests, contact {SITE.contactPerson}, {SITE.name}.
          <br />
          Email: {SITE.email}
          <br />
          Phone: {SITE.phone}
        </p>
      </Section>
    </LegalPage>
  );
}