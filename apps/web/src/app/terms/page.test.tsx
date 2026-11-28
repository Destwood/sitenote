import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import TermsPage from "./page";

const SECTIONS = [
  "Agreement",
  "The service",
  "Your account",
  "Your content",
  "Acceptable use",
  "Third-party services",
  "Availability",
  "Limitation of liability",
  "Ending",
  "Changes",
  "Contact",
];

describe("GET /terms", () => {
  it("renders the terms of service with every section", () => {
    render(<TermsPage />);

    expect(screen.getByRole("heading", { level: 1, name: "Terms of Service" })).toBeTruthy();
    for (const name of SECTIONS) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeTruthy();
    }
  });
});
