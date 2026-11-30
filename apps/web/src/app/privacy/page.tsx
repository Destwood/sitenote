import type { Metadata } from "next";

import { LEGAL_OPERATOR } from "../../legal-config";
import { LegalContact } from "../../legal-contact";
import { LegalList, LegalPage, LegalSection } from "../../legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy | Sitenote",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <LegalSection title="Who is responsible">
        <p>
          Sitenote is operated by {LEGAL_OPERATOR} (the &quot;operator&quot;, &quot;we&quot;). We
          decide why and how the personal data described here is processed.
        </p>
      </LegalSection>
      <LegalSection title="What Sitenote is">
        <p>
          Sitenote is a Chrome extension and a web app for leaving comments on live websites. A
          comment is pinned to an element or a text selection and discussed in a thread with your
          team.
        </p>
      </LegalSection>
      <LegalSection title="Data we process">
        <LegalList
          items={[
            "Account: your email address and display name. You sign in with an email code or, when enabled, with Google.",
            "Workspaces: workspace names, members, roles and invite links. Guests who join through an invite link get an anonymous session and are not asked for an email address.",
            "Comments: the text of threads and replies, mentions, status and notifications.",
            "Page reference: the address and title of the page you comment on, and the location of the pin (an element selector and, for text comments, the selected text with some surrounding text).",
            "Technical context attached to a comment: a screenshot of the page or the element, the viewport size, the browser name and version, the operating system, up to 20 recent console errors, and failed and recent network requests (method, address, status; up to 30).",
            "Tab recordings: only when you start a recording, a video of the tab and a list of up to 40 steps (clicks, typed-into fields, navigation) with element labels. Steps record which field you used, not the text you typed, but a video shows whatever is on the screen, so do not record pages that show data you do not want to share.",
            "Integrations: if you connect ClickUp or Jira, the access token you provide is stored encrypted and used only to create or link tasks you ask for.",
          ]}
        />
      </LegalSection>
      <LegalSection title="What stays in your browser">
        <p>
          The extension keeps your sign-in session, your settings and the list of sites where you
          turned Sitenote on in the browser&apos;s extension storage. Sitenote reads and changes a
          page only on sites you enabled, using an optional permission that you grant per site. It
          does not run on other pages.
        </p>
      </LegalSection>
      <LegalSection title="Why we process it">
        <LegalList
          items={[
            "To run the service: sign you in, store and show comments, sync them live for your team.",
            "To send email: notifications about replies and mentions, and sign-in codes.",
            "To create tasks in ClickUp or Jira when you ask.",
            "To keep the service secure and prevent abuse.",
          ]}
        />
        <p>
          We do not sell personal data, we do not use it for advertising and we do not use it to
          build profiles. The extension sends anonymous usage events, such as extension installed,
          thread created or recording started, to PostHog in the EU. Each event is linked only to a
          random identifier stored in your browser, and never includes page addresses, page content,
          email addresses or account identifiers. The web app contains no analytics or advertising
          trackers.
        </p>
      </LegalSection>
      <LegalSection title="Who receives data (processors)">
        <LegalList
          items={[
            "Supabase: database, authentication, file storage and server functions.",
            "Vercel: hosting of the web app.",
            "Resend: delivery of notification and sign-in emails.",
            "PostHog (EU): anonymous extension usage events, described above.",
            "ClickUp and Atlassian (Jira): only if you connect them, and only the data of the task you create or link.",
            "Google: only if you choose to sign in with Google.",
          ]}
        />
        <p>
          These providers may process data outside your country. We rely on their contractual
          safeguards for international transfers.
        </p>
      </LegalSection>
      <LegalSection title="Who can see your comments">
        <p>
          Everything in a thread, including screenshots, context and recordings, is visible to the
          members of that workspace. If you create a share link for a thread, anyone with the link
          can view it until you turn the link off. Guests you invite see the threads they are given
          access to.
        </p>
      </LegalSection>
      <LegalSection title="How long we keep data">
        <p>
          We keep data while your workspace exists. Data is deleted when it is deleted in the
          workspace or when you ask us to delete it. The public demo is reset every day.
        </p>
      </LegalSection>
      <LegalSection title="Your rights">
        <p>
          Depending on where you live (for example in the European Economic Area, the United Kingdom
          or Ukraine) you can ask to access, correct, export or delete your personal data, to
          restrict or object to its processing, and to withdraw consent. You can also complain to
          your data protection authority. Write to us using the contact below.
        </p>
      </LegalSection>
      <LegalSection title="Security">
        <p>
          Data is protected with row-level security so that each workspace reads only its own data,
          encrypted connections and encrypted storage of integration tokens. No system is perfectly
          secure.
        </p>
      </LegalSection>
      <LegalSection title="Children">
        <p>Sitenote is not meant for people under 16 and we do not knowingly collect their data.</p>
      </LegalSection>
      <LegalSection title="Changes">
        <p>
          We may update this policy. The date at the top shows the latest version. Material changes
          will be announced on this page.
        </p>
      </LegalSection>
      <LegalSection title="Chrome Web Store limited use">
        <p>
          The use of information received from Chrome APIs adheres to the Chrome Web Store User Data
          Policy, including the Limited Use requirements. Data from the pages you comment on is used
          only to provide the comment features above, is not sold or transferred to third parties
          except as described here, and is not used for creditworthiness or lending decisions.
        </p>
      </LegalSection>
      <LegalSection title="Contact">
        <LegalContact />
      </LegalSection>
    </LegalPage>
  );
}
