import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LEGAL_UPDATED } from "../legal-config";

import { LegalPage } from ".";

describe("LegalPage", () => {
  it("renders the title, the last-updated date and a brand link home", () => {
    render(
      <LegalPage title="Privacy Policy">
        <p>Body</p>
      </LegalPage>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Privacy Policy" })).toBeTruthy();
    expect(screen.getByText(`Last updated: ${LEGAL_UPDATED}`)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Sitenote" }).getAttribute("href")).toBe("/");
  });
});
