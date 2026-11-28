import { PUBLIC_LINK_BUTTON_CLASS } from "../public-styles";
import { SUPPORT_EMAIL } from "../legal-config";

export function LegalContact() {
  if (SUPPORT_EMAIL) {
    return (
      <p>
        Contact:{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className={PUBLIC_LINK_BUTTON_CLASS}>
          {SUPPORT_EMAIL}
        </a>
      </p>
    );
  }
  return <p>Contact: open an issue on the project&apos;s GitHub page.</p>;
}
