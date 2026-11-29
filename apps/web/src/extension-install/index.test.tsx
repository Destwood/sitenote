import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EXTENSION_STORE_URL } from "@sitenote/core";
import { InstallInstructions } from ".";

describe("InstallInstructions", () => {
  it("links to the Chrome Web Store", () => {
    render(<InstallInstructions lead="Install it to continue." />);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    const download = screen.getByRole("link", { name: "Add to Chrome" });
    expect(download.getAttribute("href")).toBe(EXTENSION_STORE_URL);
    expect(download.getAttribute("target")).toBe("_blank");
    expect(download.getAttribute("rel")).toBe("noreferrer");
    expect(download.hasAttribute("download")).toBe(false);
  });
});
