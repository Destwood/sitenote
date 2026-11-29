import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ERROR_MESSAGES, failure, success } from "@sitenote/widget";
import { CopyElementButton } from ".";

const mocks = vi.hoisted(() => ({ toggleCopyElementMode: vi.fn() }));
vi.mock("../message-client", () => ({ toggleCopyElementMode: mocks.toggleCopyElementMode }));

beforeEach(() => mocks.toggleCopyElementMode.mockReset());

describe("CopyElementButton", () => {
  it.each([
    [true, "Copy mode is on. Click an element on the page."],
    [false, "Copy mode is off."],
  ])("reports copy mode active=%s", async (active, message) => {
    const user = userEvent.setup();
    const onNotice = vi.fn();
    const onError = vi.fn();
    mocks.toggleCopyElementMode.mockResolvedValue(success({ active }));
    render(<CopyElementButton tabId={7} onNotice={onNotice} onError={onError} />);
    await user.click(screen.getByRole("button", { name: "Copy element context" }));
    expect(mocks.toggleCopyElementMode).toHaveBeenCalledExactlyOnceWith(7);
    expect(onNotice).toHaveBeenCalledExactlyOnceWith(message);
    expect(onError).not.toHaveBeenCalled();
  });

  it("reports a fixed error when the page does not answer", async () => {
    const user = userEvent.setup();
    const onNotice = vi.fn();
    const onError = vi.fn();
    mocks.toggleCopyElementMode.mockResolvedValue(failure("page_unavailable"));
    render(<CopyElementButton tabId={7} onNotice={onNotice} onError={onError} />);
    await user.click(screen.getByRole("button", { name: "Copy element context" }));
    expect(onError).toHaveBeenCalledExactlyOnceWith(ERROR_MESSAGES.page_unavailable);
    expect(onNotice).not.toHaveBeenCalled();
  });

  it("does not toggle when disabled", async () => {
    const user = userEvent.setup();
    render(<CopyElementButton tabId={7} onNotice={vi.fn()} onError={vi.fn()} disabled />);
    const button = screen.getByRole("button", { name: "Copy element context" });
    expect(button).toHaveProperty("disabled", true);
    expect(button.querySelector("svg")).toBeTruthy();
    await user.click(button);
    expect(mocks.toggleCopyElementMode).not.toHaveBeenCalled();
  });
});
