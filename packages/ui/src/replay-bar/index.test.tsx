import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ReplayBar, type ReplayBarProps, type ReplayBarStatus } from ".";

function renderBar(overrides: Partial<ReplayBarProps> = {}) {
  const handlers = {
    onBack: vi.fn(),
    onNext: vi.fn(),
    onPause: vi.fn(),
    onResume: vi.fn(),
    onSkip: vi.fn(),
    onRetry: vi.fn(),
    onStop: vi.fn(),
  };
  return render(
    <ReplayBar
      mode="auto"
      index={0}
      total={3}
      status="running"
      label="Clicking the header"
      {...handlers}
      {...overrides}
    />,
  );
}

describe("ReplayBar", () => {
  it("prevents mouse focus changes on controls while preserving clicks and keyboard activation", async () => {
    const onNext = vi.fn();
    renderBar({ mode: "step", status: "ready", onNext });
    const button = screen.getByRole("button", { name: "Next" });
    const event = new MouseEvent("mousedown", { bubbles: true, cancelable: true });

    fireEvent(button, event);

    expect(event.defaultPrevented).toBe(true);
    fireEvent.click(button);
    expect(onNext).toHaveBeenCalledOnce();
    button.focus();
    expect(document.activeElement).toBe(button);
    await userEvent.setup().keyboard("{Enter} ");
    expect(onNext).toHaveBeenCalledTimes(3);
  });

  it.each(["input", "ready", "running"] as const)(
    "only intercepts page pointers outside manual input: %s",
    (status) => {
      const { container } = renderBar({ status });
      const shield = container.querySelector('[aria-hidden="true"]');
      expect(shield?.classList.contains("pointer-events-auto")).toBe(status !== "input");
      expect(shield?.classList.contains("pointer-events-none")).toBe(status === "input");
      expect(screen.getByTestId("sitenote-replay-frame")).not.toBeNull();
    },
  );

  it("shows a spinner before the label while preparing the replay", () => {
    renderBar({ status: "waiting", label: "Preparing replay…" });

    const spinner = screen.getByTestId("replay-spinner");

    expect(spinner.getAttribute("aria-hidden")).toBe("true");
    expect(spinner.parentElement?.textContent).toBe("Preparing replay…");
  });

  it.each<ReplayBarStatus>(["ready", "running", "input", "missing", "done"])(
    "shows no spinner for status %s",
    (status) => {
      renderBar({ status });

      expect(screen.queryByTestId("replay-spinner")).toBeNull();
    },
  );
});
