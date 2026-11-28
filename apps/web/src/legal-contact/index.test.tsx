import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const config = vi.hoisted(() => ({ supportEmail: null as string | null }));

vi.mock("../legal-config", () => ({
  get SUPPORT_EMAIL() {
    return config.supportEmail;
  },
}));

import { LegalContact } from ".";

beforeEach(() => {
  config.supportEmail = null;
});

describe("LegalContact", () => {
  it("links the support email when one is configured", () => {
    config.supportEmail = "help@example.com";
    render(<LegalContact />);

    const link = screen.getByRole("link", { name: "help@example.com" });
    expect(link.getAttribute("href")).toBe("mailto:help@example.com");
  });

  it("points to GitHub issues without a link when no email is configured", () => {
    render(<LegalContact />);

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText(/open an issue on the project's GitHub page/)).toBeTruthy();
  });
});
