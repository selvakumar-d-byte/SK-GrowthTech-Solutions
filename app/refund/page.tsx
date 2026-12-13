import type { Metadata } from "next";
import { LegalPage, Section, List } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Refund Policy" };

export default function RefundPage() {
  return (
    <LegalPage
      title="Refund Policy"
      intro={`This policy explains when the program fee (currently ₹${SITE.fee} per internship) is refunded. It should be read with our Terms of Use.`}
    >
      <Section title="1. When you get a full refund">
        <List
          items={[
            "Your application is rejected after you have paid.",
            "You withdraw before the first task has been unlocked for you.",
            "We cancel the program or are unable to start your internship.",
            "You are charged more than once for the same internship, or your payment is debited but not received by us.",
          ]}
        />
      </Section>

      <Section title="2. When a refund is not available">
        <List
          items={[
            "After the first task has been unlocked for you, because mentor time and program resources have then been allocated to you.",
            "If you are removed from the program for breaking our Terms of Use, for example plagiarism or misuse.",
            "If you do not complete the tasks or miss deadlines.",
            "For certificates already issued.",
          ]}
        />
      </Section>

      <Section title="3. How to request a refund">
        <p>Email {SITE.email} from your registered email address with:</p>
        <List
          items={[
            "your full name and the internship name;",
            "the payment date, amount and transaction reference (UTR);",
            "the reason for your request.",
          ]}
        />
      </Section>

      <Section title="4. How long it takes">
        <p>
          We review your request and reply within {SITE.refundDays} working days. Approved refunds are sent to the same
          account or UPI ID the payment came from, usually within {SITE.refundDays} working days of approval. Your bank may
          take a few more days to show the credit.
        </p>
      </Section>

      <Section title="5. Contact">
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