import { describe, expect, it } from "vitest";

import { LEGAL_UPDATED } from ".";

describe("legal config", () => {
  it("publishes the last-updated date as YYYY-MM-DD", () => {
    expect(LEGAL_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
