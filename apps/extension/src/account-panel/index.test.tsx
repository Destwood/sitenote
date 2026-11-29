import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { failure, success } from "@sitenote/widget";
import type { SiteControl } from "../site-panel";
import { AccountPanel, initialOf } from ".";

const mocks = vi.hoisted(() => ({
  sendMessage: vi.fn<(request: { type: string }) => Promise<unknown>>(),
}));

vi.mock("../message-client", () => ({
  sendMessage: (request: { type: string }) =>
    request.type === "preferences.getSelectionPlacement"
      ? Promise.resolve(success("below"))
      : mocks.sendMessage(request),
}));

const USER = { id: "u", email: "max@sitenote.test", displayName: "Max Member", isAnonymous: false };

beforeEach(() => {
  mocks.sendMessage.mockReset();
  mocks.sendMessage.mockResolvedValue(success("below"));
});

describe("initialOf", () => {
  it("uppercases the first character of an accented name", () => {
    expect(initialOf("  élan")).toBe("É");
  });

  it("falls back to a question mark for an empty name", () => {
    expect(initialOf("   ")).toBe("?");
  });
});

describe("AccountPanel", () => {
  it("shows the display name with the email as its tooltip and as small text", () => {
    render(<AccountPanel site={null} onManageSites={vi.fn()} user={USER} onSignedOut={vi.fn()} />);

    const name = screen.getByTestId("display-name");
    expect(name.textContent).toBe("Max Member");
    expect(name.getAttribute("title")).toBe("max@sitenote.test");
    expect(screen.getByText("max@sitenote.test")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("M")).toBeTruthy();
  });

  it("labels a user without an email as a guest session", () => {
    render(
      <AccountPanel
        site={null}
        onManageSites={vi.fn()}
        user={{ ...USER, email: null, displayName: "Guest", isAnonymous: true }}
        onSignedOut={vi.fn()}
      />,
    );

    expect(screen.getByTestId("display-name").getAttribute("title")).toBe("Guest session");
    expect(screen.queryByText("max@sitenote.test")).toBeNull();
  });

  it("offers placement, allowed sites and sign out without a site", () => {
    render(<AccountPanel site={null} onManageSites={vi.fn()} user={USER} onSignedOut={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Sign out" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Account settings" })).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(screen.getByRole("group", { name: "Settings" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Button above" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Allowed sites" })).toBeTruthy();
    expect(screen.queryByRole("checkbox", { name: "Capture console errors" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Disable on this site" })).toBeNull();
  });

  it("signs out and reports the new state", async () => {
    const user = userEvent.setup();
    const onSignedOut = vi.fn();
    mocks.sendMessage.mockResolvedValueOnce(success({ status: "signedOut" }));
    render(
      <AccountPanel site={null} onManageSites={vi.fn()} user={USER} onSignedOut={onSignedOut} />,
    );

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await vi.waitFor(() => {
      expect(onSignedOut).toHaveBeenCalledExactlyOnceWith({ status: "signedOut" });
    });
    expect(mocks.sendMessage).toHaveBeenCalledWith({ type: "auth.signOut" });
  });

  it("shows the signing out label while the request is pending", async () => {
    const user = userEvent.setup();
    let answer: (value: unknown) => void = () => undefined;
    mocks.sendMessage.mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    render(<AccountPanel site={null} onManageSites={vi.fn()} user={USER} onSignedOut={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    expect(screen.getByRole("button", { name: "Signing out..." })).toHaveProperty("disabled", true);
    answer(success({ status: "signedOut" }));
  });

  it("shows a fixed message when signing out fails", async () => {
    const user = userEvent.setup();
    const onSignedOut = vi.fn();
    mocks.sendMessage.mockResolvedValueOnce(failure("sign_out_failed"));
    render(
      <AccountPanel site={null} onManageSites={vi.fn()} user={USER} onSignedOut={onSignedOut} />,
    );

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    expect((await screen.findByRole("alert")).textContent).toContain("could not sign you out");
    expect(onSignedOut).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Sign out" })).toHaveProperty("disabled", false);
  });

  it("renders a name as text and never as markup", () => {
    render(
      <AccountPanel
        site={null}
        onManageSites={vi.fn()}
        user={{ ...USER, displayName: "<img src=x onerror=alert(1)>" }}
        onSignedOut={vi.fn()}
      />,
    );

    expect(screen.getByTestId("display-name").textContent).toContain(
      "<img src=x onerror=alert(1)>",
    );
    expect(document.querySelector("img")).toBeNull();
  });
});

describe("AccountPanel site settings", () => {
  function renderSettings(overrides: Partial<SiteControl> = {}) {
    const site: SiteControl = {
      host: "example.test",
      enabled: true,
      captureErrors: true,
      busy: false,
      onToggleCapture: vi.fn(),
      onDisable: vi.fn(),
      ...overrides,
    };
    const onManageSites = vi.fn();
    render(
      <AccountPanel user={USER} site={site} onManageSites={onManageSites} onSignedOut={vi.fn()} />,
    );
    return { site, onManageSites };
  }

  it("shows the site caption and calls the capture, disable and manage callbacks", async () => {
    const user = userEvent.setup();
    const { site, onManageSites } = renderSettings();
    expect(screen.getByText("On example.test")).toBeTruthy();
    expect(
      screen.getByRole<HTMLInputElement>("checkbox", { name: "Capture console errors" }).checked,
    ).toBe(true);
    await user.click(screen.getByRole("checkbox", { name: "Capture console errors" }));
    expect(site.onToggleCapture).toHaveBeenCalledExactlyOnceWith(false);
    await user.click(screen.getByRole("button", { name: "Disable on this site" }));
    expect(site.onDisable).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Allowed sites" }));
    expect(onManageSites).toHaveBeenCalledOnce();
  });

  it("disables site controls while busy", async () => {
    const user = userEvent.setup();
    const { site } = renderSettings({ busy: true });
    const capture = screen.getByRole("checkbox", { name: "Capture console errors" });
    const disable = screen.getByRole("button", { name: "Disable on this site" });
    expect(capture).toHaveProperty("disabled", true);
    expect(disable).toHaveProperty("disabled", true);
    await user.click(capture);
    await user.click(disable);
    expect(site.onToggleCapture).not.toHaveBeenCalled();
    expect(site.onDisable).not.toHaveBeenCalled();
  });

  it("hides site-specific controls when disabled", () => {
    renderSettings({ enabled: false, captureErrors: null });
    expect(screen.queryByRole("checkbox", { name: "Capture console errors" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Disable on this site" })).toBeNull();
    expect(screen.queryByText("On example.test")).toBeNull();
  });
});
