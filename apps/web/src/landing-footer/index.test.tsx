import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LandingFooter } from ".";

describe("LandingFooter", () => {
  it("links the demo and sign-in from the footer navigation", () => {
    render(<LandingFooter signedIn={false} />);
    const nav = screen.getByRole("navigation", { name: "Footer" });
    expect(within(nav).getByRole("link", { name: "Demo" }).getAttribute("href")).toBe("/demo");
    expect(within(nav).getByRole("link", { name: "Sign in" }).getAttribute("href")).toBe(
      "/sign-in",
    );
  });

  it("prefixes the in-page anchors with the base path", () => {
    render(<LandingFooter signedIn={false} basePath="/" />);
    const nav = screen.getByRole("navigation", { name: "Footer" });
    expect(within(nav).getByRole("link", { name: "Features" }).getAttribute("href")).toBe(
      "/#features",
    );
    expect(within(nav).getByRole("link", { name: "Download" }).getAttribute("href")).toBe(
      "/#install",
    );
    expect(within(nav).getByRole("link", { name: "Questions" }).getAttribute("href")).toBe("/#faq");
  });

  it("links the privacy policy and terms from the footer navigation", () => {
    render(<LandingFooter signedIn={false} />);
    const nav = screen.getByRole("navigation", { name: "Footer" });
    expect(within(nav).getByRole("link", { name: "Privacy" }).getAttribute("href")).toBe(
      "/privacy",
    );
    expect(within(nav).getByRole("link", { name: "Terms" }).getAttribute("href")).toBe("/terms");
  });

  it("links a signed-in member to the dashboard instead of sign-in", () => {
    render(<LandingFooter signedIn />);
    const nav = screen.getByRole("navigation", { name: "Footer" });
    expect(within(nav).getByRole("link", { name: "Dashboard" }).getAttribute("href")).toBe(
      "/app/dashboard",
    );
    expect(within(nav).queryByRole("link", { name: "Sign in" })).toBeNull();
  });
});
