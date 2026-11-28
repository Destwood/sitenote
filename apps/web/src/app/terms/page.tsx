import type { Metadata } from "next";

import { LEGAL_OPERATOR } from "../../legal-config";
import { LegalContact } from "../../legal-contact";
import { LegalList, LegalPage, LegalSection } from "../../legal-page";

export const metadata: Metadata = {
  title: "Terms of Service | Sitenote",
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <LegalSection title="Agreement">
        <p>
          By using the Sitenote extension or web app you agree to these terms. If you use it for a
          team or a company, you confirm that you may accept them for that team or company.
        </p>
      </LegalSection>
      <LegalSection title="The service">
        <p>
          Sitenote lets you leave and discuss comments on live websites. The service is provided by{" "}
          {LEGAL_OPERATOR} and may change over time. Features may be added, limited or removed.
        </p>
      </LegalSection>
      <LegalSection title="Your account">
        <p>
          You are responsible for your account and for everything done through it. Give correct
          information and keep access to your email secure. Tell us if you notice unauthorized use.
        </p>
      </LegalSection>
      <LegalSection title="Your content">
        <p>
          You keep ownership of the comments, screenshots and recordings you create. You give us a
          limited licence to store, process and display them only to run the service for you and the
          people you share them with. You are responsible for having the right to capture and share
          the pages you comment on.
        </p>
      </LegalSection>
      <LegalSection title="Acceptable use">
        <LegalList
          items={[
            "Do not use Sitenote to break the law or the rights of others.",
            "Do not record or capture pages with personal data of other people unless you may do so.",
            "Do not try to access other workspaces, disrupt the service or bypass its limits.",
            "Do not upload malware or abusive content.",
          ]}
        />
        <p>We may suspend accounts that break these rules.</p>
      </LegalSection>
      <LegalSection title="Third-party services">
        <p>
          Integrations with ClickUp, Jira and Google work under their own terms. We are not
          responsible for those services.
        </p>
      </LegalSection>
      <LegalSection title="Availability">
        <p>
          The service is provided as is and as available. We try to keep it running but do not
          promise uninterrupted or error-free operation.
        </p>
      </LegalSection>
      <LegalSection title="Limitation of liability">
        <p>
          To the extent allowed by law, {LEGAL_OPERATOR} is not liable for indirect or consequential
          losses, lost profits or lost data. Nothing here limits liability that cannot be limited by
          law, including your statutory consumer rights.
        </p>
      </LegalSection>
      <LegalSection title="Ending">
        <p>
          You can stop using Sitenote at any time and ask us to delete your data. We may end or
          suspend the service or your access, and we will try to give notice when we can.
        </p>
      </LegalSection>
      <LegalSection title="Changes">
        <p>
          We may update these terms. Using Sitenote after a change means you accept the new version.
        </p>
      </LegalSection>
      <LegalSection title="Contact">
        <LegalContact />
      </LegalSection>
    </LegalPage>
  );
}
