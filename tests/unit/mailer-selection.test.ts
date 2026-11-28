import { describe, expect, it } from "vitest";

import { shouldSendForReal } from "@/lib/mailer";

describe("shouldSendForReal", () => {
  it.each(["production", "development"] as const)("envoie réellement en %s", (nodeEnv) => {
    expect(shouldSendForReal(nodeEnv)).toBe(true);
  });

  it("n'envoie jamais pendant les tests", () => {
    expect(shouldSendForReal("test")).toBe(false);
  });
});
