import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import PrivacyPage from "./page";

const SECTIONS = [
  "Who is responsible",
  "What Sitenote is",
  "Data we process",
  "What stays in your browser",
  "Why we process it",
  "Who receives data (processors)",
  "Who can see your comments",
  "How long we keep data",
  "Your rights",
  "Security",
  "Children",
  "Changes",
  "Chrome Web Store limited use",
  "Contact",
];

describe("GET /privacy", () => {
  it("renders the privacy policy with every section", () => {
    render(<PrivacyPage />);

    expect(screen.getByRole("heading", { level: 1, name: "Privacy Policy" })).toBeTruthy();
    for (const name of SECTIONS) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeTruthy();
    }
  });
});
