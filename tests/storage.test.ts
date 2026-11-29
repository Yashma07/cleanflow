import { describe, expect, it } from "vitest";
import {
  detectImageExtensionFromBytes,
  readUploadedImage,
} from "@/lib/storage";

describe("CLEANFLOW upload security checks", () => {
  it("accepts valid JPEG, PNG, and WebP magic bytes", () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
    ]);
    const webp = Buffer.from("RIFF0000WEBP", "ascii");

    expect(detectImageExtensionFromBytes(jpeg)).toBe("jpg");
    expect(detectImageExtensionFromBytes(png)).toBe("png");
    expect(detectImageExtensionFromBytes(webp)).toBe("webp");
  });

  it("rejects spoofed HTML or script payloads disguised as images", () => {
    const maliciousHtml = Buffer.from("<script>alert(1)</script>", "utf8");
    expect(detectImageExtensionFromBytes(maliciousHtml)).toBeNull();
  });

  it("blocks directory traversal filenames when serving uploads", async () => {
    expect(await readUploadedImage("../.env")).toBeNull();
    expect(await readUploadedImage("..\\package.json")).toBeNull();
    expect(await readUploadedImage("script.js")).toBeNull();
  });
});
