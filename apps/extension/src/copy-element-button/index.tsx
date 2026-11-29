import { ERROR_MESSAGES } from "@sitenote/widget";

import { Icon } from "../icon";
import { toggleCopyElementMode } from "../message-client";

interface CopyElementButtonProps {
  tabId: number;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
  disabled?: boolean;
}

export function CopyElementButton({ tabId, onNotice, onError, disabled }: CopyElementButtonProps) {
  async function toggle() {
    const result = await toggleCopyElementMode(tabId);
    if (!result.ok) {
      onError(ERROR_MESSAGES[result.error.code]);
      return;
    }
    onNotice(
      result.data.active ? "Copy mode is on. Click an element on the page." : "Copy mode is off.",
    );
  }

  return (
    <button
      type="button"
      onClick={() => void toggle()}
      disabled={disabled}
      className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white text-sm font-semibold text-neutral-900 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Icon name="clipboard" size={17} />
      Copy element context
    </button>
  );
}
