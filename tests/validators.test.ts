import { describe, expect, it } from "vitest";
import {
  eventCreateSchema,
  forgotPasswordSchema,
  registerSchema,
  reportCreateSchema,
  resetPasswordSchema,
} from "@/lib/validators/schemas";
import { generateTrackingCode } from "@/lib/tracking";

describe("CLEANFLOW input validation schemas", () => {
  it("accepts valid volunteer registration and normalizes email", () => {
    const result = registerSchema.safeParse({
      name: "Alex Mercer",
      email: "  ALEX@Example.ORG ",
      password: "StrongPassword123",
      accountType: "VOLUNTEER",
      city: "Portland",
      availability: "WEEKENDS",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("alex@example.org");
    }
  });

  it("blocks registering as ADMIN through public registration schema", () => {
    const result = registerSchema.safeParse({
      name: "Intruder",
      email: "bad@example.com",
      password: "Password123",
      accountType: "ADMIN",
    });

    expect(result.success).toBe(false);
  });

  it("rejects out-of-range latitude/longitude in pollution reports", () => {
    const result = reportCreateSchema.safeParse({
      title: "Plastic pileup near bridge",
      description: "Large cluster of bottles trapped near the pier.",
      riverName: "Willamette River",
      locationLabel: "Hawthorne Dock",
      latitude: 145.5,
      longitude: -122.6,
      wasteType: "PLASTIC",
      severity: "HIGH",
    });

    expect(result.success).toBe(false);
  });

  it("validates cleaning event creation fields", () => {
    const result = eventCreateSchema.safeParse({
      title: "Saturday Riverbank Cleanup",
      description: "Meet at dock with gloves and sorting bags.",
      riverName: "Willamette River",
      meetingPoint: "Eastbank Dock B",
      latitude: 45.5152,
      longitude: -122.6685,
      eventDate: "2026-12-10T09:00",
      durationHours: 3,
      maxVolunteers: 20,
    });

    expect(result.success).toBe(true);
  });

  it("validates password reset schemas and generates CF tracking codes", () => {
    expect(
      forgotPasswordSchema.safeParse({ email: " USER@CleanFlow.org " }).success
    ).toBe(true);
    expect(
      resetPasswordSchema.safeParse({ token: "short", password: "Password123" })
        .success
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        token: "valid-token-value-12345",
        password: "Password123",
      }).success
    ).toBe(true);

    const code = generateTrackingCode();
    expect(code).toMatch(/^CF-\d{4}-[0-9A-F]{6}$/);
  });
});
