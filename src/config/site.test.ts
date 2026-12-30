import { describe, expect, it } from "vitest";
import { siteConfig } from "./site";

describe("showcase release configuration", () => {
  it("keeps commerce disabled until a separately reviewed release", () => {
    expect(siteConfig.commerceEnabled).toBe(false);
  });

  it("keeps the sample-content notice visible", () => {
    expect(siteConfig.showDemoNotice).toBe(true);
  });
});
