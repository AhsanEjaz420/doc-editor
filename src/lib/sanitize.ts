import sanitizeHtml from "sanitize-html";

/**
 * The only HTML allowed into storage. The allowlist mirrors the editor
 * schema exactly (paragraphs, H1–H3, bold, italic, underline, lists), so
 * anything else is stripped on every write — imports and saves alike.
 * Tiptap is configured to only produce this subset.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "h1", "h2", "h3", "strong", "em", "u", "ul", "ol", "li"],
  allowedAttributes: {},
  allowedSchemes: [],
  disallowedTagsMode: "discard",
  nonTextTags: ["script", "style", "textarea", "noscript", "title", "head"],
  transformTags: {
    b: "strong",
    i: "em",
    h4: "h3",
    h5: "h3",
    h6: "h3",
  },
};

export function sanitizeDocumentHtml(html: string): string {
  return sanitizeHtml(html, OPTIONS).trim();
}
