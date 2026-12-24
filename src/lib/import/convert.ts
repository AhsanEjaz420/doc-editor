import { marked } from "marked";
import mammoth from "mammoth";

import { HttpError } from "../errors";
import { sanitizeDocumentHtml } from "../sanitize";
import { hasZipSignature, validateUpload, type SupportedExtension } from "./limits";

export interface ImportedDocument {
  suggestedTitle: string;
  contentHtml: string;
}

/**
 * file bytes → sanitized HTML matching the editor schema.
 * Everything produced here passes through sanitizeDocumentHtml, so imports
 * can never introduce markup the editor itself cannot create.
 */
export async function fileToHtml(ext: SupportedExtension, bytes: Uint8Array): Promise<string> {
  let html: string;
  if (ext === ".docx") {
    if (!hasZipSignature(bytes)) {
      throw new HttpError(400, "This does not look like a valid .docx file.");
    }
    const result = await mammoth.convertToHtml(
      { buffer: Buffer.from(bytes) },
      {
        styleMap: [
          "u[style-name='Underline'] => u",
          "u => u",
        ],
      },
    );
    html = result.value;
  } else {
    const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    html = ext === ".md" ? String(await marked.parse(text)) : plainTextToHtml(text);
  }
  return sanitizeDocumentHtml(html);
}

export function plainTextToHtml(text: string): string {
  const blocks = text.replace(/\r\n/g, "\n").split(/\n{2,}/);
  const paragraphs: string[] = [];
  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;
    const inner = trimmed
      .split("\n")
      .map((line) => escapeHtml(line))
      .join("<br>");
    paragraphs.push(`<p>${inner}</p>`);
  }
  return paragraphs.join("") || "<p></p>";
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Title comes from the first heading in the content, else the filename. */
export function suggestedTitle(contentHtml: string, filename: string): string {
  const h1 = contentHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1) {
    const text = h1[1].replace(/<[^>]+>/g, "").trim();
    if (text) return truncate(text, 120);
  }
  const stem = filename.replace(/\.[^.]+$/, "").trim() || "Imported document";
  return truncate(stem.replace(/[_-]+/g, " "), 120);
}

function truncate(s: string, max: number): string {
  return s.length <= max ? s : `${s.slice(0, max - 1).trimEnd()}…`;
}

export async function importFile(filename: string, bytes: Uint8Array): Promise<ImportedDocument> {
  const ext = validateUpload(filename, bytes.byteLength);
  const contentHtml = await fileToHtml(ext, bytes);
  return { suggestedTitle: suggestedTitle(contentHtml, filename), contentHtml };
}
