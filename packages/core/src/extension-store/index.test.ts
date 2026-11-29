import { describe, expect, it } from "vitest";

import { EXTENSION_STORE_URL } from ".";

describe("EXTENSION_STORE_URL", () => {
  it("links to the Sitenote Chrome Web Store listing", () => {
    expect(EXTENSION_STORE_URL.startsWith("https://chromewebstore.google.com/detail/")).toBe(true);
    expect(EXTENSION_STORE_URL.endsWith("/fnaiiehfnllclfomeompfgblfjacocja")).toBe(true);
  });
});
