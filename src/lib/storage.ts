import { randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const UPLOADS_DIR = path.join(process.cwd(), "uploads");

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Inspects file magic bytes to prevent renamed executable or HTML uploads.
 */
export function detectImageExtensionFromBytes(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

export function validateImageFileMetadata(file: File): string | null {
  if (!file || file.size === 0) {
    return "Please select an image file to upload.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Image file must be 5 MB or smaller.";
  }
  if (!ALLOWED_MIME_TO_EXT[file.type]) {
    return "Only JPG, PNG, and WebP images are supported.";
  }
  return null;
}

/**
 * Validates and persists an uploaded image safely outside public/.
 * Returns the API URL path used to render the image.
 */
export async function saveUploadedImage(file: File): Promise<string> {
  const metaError = validateImageFileMetadata(file);
  if (metaError) {
    throw new Error(metaError);
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const verifiedExt = detectImageExtensionFromBytes(buffer);
  if (!verifiedExt) {
    throw new Error("The uploaded file is not a valid JPG, PNG, or WebP image.");
  }

  await mkdir(UPLOADS_DIR, { recursive: true });
  const filename = `${randomUUID()}.${verifiedExt}`;
  const destination = path.join(UPLOADS_DIR, filename);

  await writeFile(destination, buffer);
  return `/api/uploads/${filename}`;
}

export async function readUploadedImage(filename: string): Promise<{
  buffer: Buffer;
  contentType: string;
} | null> {
  // Reject any path traversal attempts or unexpected filename formats
  if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(filename)) {
    return null;
  }

  const safePath = path.resolve(UPLOADS_DIR, filename);
  if (!safePath.startsWith(path.resolve(UPLOADS_DIR))) {
    return null;
  }

  try {
    const buffer = await readFile(safePath);
    const ext = path.extname(filename).toLowerCase();
    const contentType =
      ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    return { buffer, contentType };
  } catch {
    return null;
  }
}
