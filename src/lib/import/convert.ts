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
        // Embedded style maps carry document-local style names (e.g. a
        // custom "My List" style) that the default map cannot resolve.
        includeEmbeddedStyleMap: true,
        styleMap: ["u[style-name='Underline'] => u", "u => u"],
      },
    );
    html = literalListsToLists(result.value);
  } else {
    const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    html = ext === ".md" ? String(await marked.parse(text)) : plainTextToHtml(text);
  }
  return sanitizeDocumentHtml(html);
}

/**
 * Word files often contain "lists" that are really paragraphs starting with
 * a literal bullet (•, -, *) or number (1., 2)) — mammoth only converts real
 * Word numbering to <ul>/<ol>. Detect consecutive such paragraphs and group
 * them into proper lists so the structure survives import.
 */
export function literalListsToLists(html: string): string {
  const paraRe = /<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi;
  let out = "";
  let lastIndex = 0;
  let listType: "ul" | "ol" | null = null;
  let items: string[] = [];

  const flush = () => {
    if (listType && items.length) {
      out += `<${listType}>${items.map((i) => `<li>${i}</li>`).join("")}</${listType}>`;
    }
    listType = null;
    items = [];
  };

  for (const match of html.matchAll(paraRe)) {
    const inner = match[1];
    const marker = listMarkerOf(inner);
    out += html.slice(lastIndex, match.index);
    lastIndex = match.index! + match[0].length;

    if (marker) {
      if (listType !== marker.type) flush();
      listType = marker.type;
      items.push(marker.content);
    } else {
      flush();
      out += match[0];
    }
  }
  out += html.slice(lastIndex);
  flush();
  return out;
}

function listMarkerOf(inner: string): { type: "ul" | "ol"; content: string } | null {
  const bullet = inner.match(/^[\s ]*[•◦▪·‣∙*\-–—][\s ]+/);
  if (bullet) return { type: "ul", content: inner.slice(bullet[0].length) };
  const numbered = inner.match(/^[\s ]*\d{1,3}[.)][\s ]+/);
  if (numbered) return { type: "ol", content: inner.slice(numbered[0].length) };
  return null;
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
