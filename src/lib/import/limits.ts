import { HttpError } from "../errors";

// 4 MB stays under the ~4.5 MB request-body ceiling of serverless hosts
// (Vercel functions), so imports keep working after deployment.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

export const SUPPORTED_EXTENSIONS = [".txt", ".md", ".docx"] as const;
export type SupportedExtension = (typeof SUPPORTED_EXTENSIONS)[number];

const DOCX_ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04]; // "PK\x03\x04"

export function extensionOf(filename: string): string {
  const dot = filename.lastIndexOf(".");
  return dot >= 0 ? filename.slice(dot).toLowerCase() : "";
}

/** Throws HttpError(400/413) on anything we refuse to import. */
export function validateUpload(filename: string, byteLength: number): SupportedExtension {
  const ext = extensionOf(filename);
  if (!(SUPPORTED_EXTENSIONS as readonly string[]).includes(ext)) {
    throw new HttpError(
      400,
      `Unsupported file type "${ext || "(none)"}". Supported: ${SUPPORTED_EXTENSIONS.join(", ")}.`,
    );
  }
  if (byteLength === 0) throw new HttpError(400, "The uploaded file is empty.");
  if (byteLength > MAX_UPLOAD_BYTES) {
    throw new HttpError(413, "File is too large. The limit is 4 MB.");
  }
  return ext as SupportedExtension;
}

export function hasZipSignature(bytes: Uint8Array): boolean {
  return DOCX_ZIP_SIGNATURE.every((b, i) => bytes[i] === b);
}
