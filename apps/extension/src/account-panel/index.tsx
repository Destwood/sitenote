import { useState } from "react";

import { ERROR_CLASS, MENU_ITEM_CLASS } from "../form-controls";
import { Icon } from "../icon";
import { sendMessage } from "../message-client";
import { type AuthState } from "../messages";
import { ERROR_MESSAGES, type ErrorCode } from "@sitenote/widget";
import { SelectionPlacementControl } from "../selection-placement-control";
import type { SiteControl } from "../site-panel";

type SignedInState = Extract<AuthState, { status: "signedIn" }>;

interface AccountPanelProps {
  user: SignedInState["user"];
  site: SiteControl | null;
  onManageSites: () => void;
  onSignedOut: (state: AuthState) => void;
}

export function initialOf(name: string): string {
  return Array.from(name.trim())[0]?.toLocaleUpperCase() ?? "?";
}

export function AccountPanel({ user, site, onManageSites, onSignedOut }: AccountPanelProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);

  async function handleSignOut() {
    if (busy) {
      return;
    }
    setBusy(true);
    setError(null);
    const result = await sendMessage({ type: "auth.signOut" });
    setBusy(false);
    if (!result.ok) {
      setError(result.error.code);
      return;
    }
    onSignedOut(result.data);
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2.5 border-b border-neutral-200 px-2 pt-2 pb-3">
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-stone-200 text-xs font-bold text-stone-700"
        >
          {initialOf(user.displayName)}
        </span>
        <span className="flex min-w-0 flex-col">
          <span
            data-testid="display-name"
            title={user.email ?? "Guest session"}
            className="truncate text-sm font-semibold text-neutral-900"
          >
            {user.displayName}
          </span>
          {user.email === null ? null : (
            <span className="truncate text-xs text-neutral-500">{user.email}</span>
          )}
        </span>
      </div>
      <div role="group" aria-label="Settings" className="flex flex-col gap-0.5">
        <h3 className="px-2 pt-2 text-xs font-semibold text-neutral-500">Settings</h3>
        <SelectionPlacementControl />
        {site?.captureErrors == null ? null : (
          <label className="relative flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-2 hover:bg-neutral-100">
            <span className="flex flex-col">
              <span id="capture-console-errors" className="text-sm font-medium text-neutral-900">
                Capture console errors
              </span>
              <span className="text-xs text-neutral-500">Attach recent errors to comments</span>
            </span>
            <input
              type="checkbox"
              aria-labelledby="capture-console-errors"
              checked={site.captureErrors}
              disabled={site.busy}
              onChange={(event) => {
                site.onToggleCapture(event.target.checked);
              }}
              className="peer absolute top-1/2 right-2 h-4 w-7 -translate-y-1/2 cursor-pointer opacity-0 disabled:cursor-default"
            />
            <span className="pointer-events-none relative inline-flex h-4 w-7 shrink-0 rounded-full bg-neutral-300 transition-colors after:absolute after:top-0.5 after:left-0.5 after:size-3 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:content-[''] peer-checked:bg-green-600 peer-checked:after:translate-x-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-neutral-900 peer-disabled:opacity-60" />
          </label>
        )}
        <button type="button" className={MENU_ITEM_CLASS} onClick={onManageSites}>
          <Icon name="sites" size={15} />
          Allowed sites
        </button>
        {site?.enabled ? (
          <>
            <p className="px-2 pt-2 text-xs text-neutral-500">On {site.host}</p>
            <button
              type="button"
              disabled={site.busy}
              className={`${MENU_ITEM_CLASS} text-red-700`}
              onClick={site.onDisable}
            >
              <Icon name="error" size={15} />
              Disable on this site
            </button>
          </>
        ) : null}
      </div>
      <hr className="my-1 border-neutral-200" />
      <button
        type="button"
        onClick={() => void handleSignOut()}
        disabled={busy}
        className="flex h-9 w-full items-center gap-2 rounded-md px-2 text-left text-sm font-medium text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Icon name="logout" size={15} />
        {busy ? "Signing out..." : "Sign out"}
      </button>
      {error === null ? null : (
        <p role="alert" className={ERROR_CLASS}>
          {ERROR_MESSAGES[error]}
        </p>
      )}
    </div>
  );
}
