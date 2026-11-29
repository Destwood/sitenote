import { EXTENSION_STORE_URL } from "@sitenote/core";
import { PUBLIC_PRIMARY_BUTTON_CLASS } from "../public-styles";

interface InstallInstructionsProps {
  lead: string;
}

export function InstallInstructions({ lead }: InstallInstructionsProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-5 text-sm leading-6 text-neutral-700">
      <h2 className="font-semibold text-neutral-900">Install the Sitenote extension</h2>
      <p>{lead}</p>
      <a
        href={EXTENSION_STORE_URL}
        target="_blank"
        rel="noreferrer"
        className={`${PUBLIC_PRIMARY_BUTTON_CLASS} w-fit`}
      >
        Add to Chrome
      </a>
    </div>
  );
}
