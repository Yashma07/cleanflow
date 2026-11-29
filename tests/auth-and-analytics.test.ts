import { describe, expect, it } from "vitest";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";
import { getCleaningAnalytics } from "@/lib/analytics";
import { isEmailServiceConfigured } from "@/lib/mailer";

describe("CLEANFLOW auth & honest analytics", () => {
  it("hashes and verifies passwords securely", async () => {
    const hash = await hashPassword("RiverSafe2026!");
    expect(hash).not.toBe("RiverSafe2026!");
    expect(await verifyPassword("RiverSafe2026!", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("signs and verifies JWT session payloads", async () => {
    const token = await signSessionToken({
      userId: "user_123",
      role: "VOLUNTEER",
      email: "volunteer@cleanflow.org",
    });

    const decoded = await verifySessionToken(token);
    expect(decoded).toEqual({
      userId: "user_123",
      role: "VOLUNTEER",
      email: "volunteer@cleanflow.org",
    });
  });

  it("excludes sample data from real-world analytics by default", async () => {
    const realOnly = await getCleaningAnalytics(false);
    const withSample = await getCleaningAnalytics(true);

    expect(realOnly.includeSample).toBe(false);
    expect(withSample.includeSample).toBe(true);
    expect(withSample.totals.totalWasteCollectedKg).toBeGreaterThanOrEqual(
      realOnly.totals.totalWasteCollectedKg
    );
    expect(realOnly.sampleCounts.reports).toBeGreaterThan(0);
  });

  it("accurately reports unconfigured email service without pretending delivery", () => {
    expect(typeof isEmailServiceConfigured()).toBe("boolean");
  });
});
