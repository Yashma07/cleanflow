import { randomBytes } from "crypto";

/**
 * Generates a human-friendly unique tracking code, e.g. CF-2026-8F3A19.
 */
export function generateTrackingCode(): string {
  const year = new Date().getFullYear();
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `CF-${year}-${suffix}`;
}
