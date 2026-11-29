import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EXTENSION_STORE_URL } from "@sitenote/core";
import { AppAccount, AppHeader } from ".";

describe("AppHeader", () => {
  it("shows the connect and store links when the extension can be connected", () => {
    render(<AppHeader displayName="Yurii" canConnectExtension />);
    expect(screen.getByRole("link", { name: "Connect the extension" }).getAttribute("href")).toBe(
      "/extension/connect",
    );
    const download = screen.getByRole("link", { name: "Get the extension" });
    expect(download.getAttribute("href")).toBe(EXTENSION_STORE_URL);
    expect(download.getAttribute("target")).toBe("_blank");
    expect(download.getAttribute("rel")).toBe("noreferrer");
    expect(download.hasAttribute("download")).toBe(false);
  });

  it("hides both extension links when the extension cannot be connected", () => {
    render(<AppHeader displayName="Yurii" canConnectExtension={false} />);
    expect(screen.queryByRole("link", { name: "Connect the extension" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Get the extension" })).toBeNull();
  });
});

describe("AppAccount", () => {
  it("shows the connect and store links when the extension can be connected", () => {
    render(<AppAccount displayName="Yurii" canConnectExtension />);
    expect(screen.getByRole("link", { name: "Connect the extension" }).getAttribute("href")).toBe(
      "/extension/connect",
    );
    const download = screen.getByRole("link", { name: "Get the extension" });
    expect(download.getAttribute("href")).toBe(EXTENSION_STORE_URL);
    expect(download.getAttribute("target")).toBe("_blank");
    expect(download.getAttribute("rel")).toBe("noreferrer");
    expect(download.hasAttribute("download")).toBe(false);
  });

  it("hides both extension links when the extension cannot be connected", () => {
    render(<AppAccount displayName="Yurii" canConnectExtension={false} />);
    expect(screen.queryByRole("link", { name: "Connect the extension" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Get the extension" })).toBeNull();
  });
});
