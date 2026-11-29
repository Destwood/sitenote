import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EXTENSION_STORE_URL } from "@sitenote/core";
import { LandingInstall } from ".";

describe("LandingInstall", () => {
  it("links to the Chrome Web Store", () => {
    render(<LandingInstall />);
    const section = screen.getByRole("region", { name: "Install the extension" });
    expect(section.id).toBe("install");
    expect(within(section).queryAllByRole("listitem")).toHaveLength(0);
    const download = within(section).getByRole("link", { name: "Add to Chrome" });
    expect(download.getAttribute("href")).toBe(EXTENSION_STORE_URL);
    expect(download.getAttribute("target")).toBe("_blank");
    expect(download.getAttribute("rel")).toBe("noreferrer");
    expect(download.hasAttribute("download")).toBe(false);
  });
});
