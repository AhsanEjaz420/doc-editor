import { describe, expect, it } from "vitest";

import { sanitizeDocumentHtml } from "./sanitize";

describe("sanitizeDocumentHtml", () => {
  it("keeps allowed formatting", () => {
    const input = "<h1>Title</h1><p>Hello <strong>bold</strong> <em>it</em> <u>u</u></p><ul><li>a</li></ul><ol><li>b</li></ol>";
    expect(sanitizeDocumentHtml(input)).toBe(input);
  });

  it("strips scripts, handlers, links and disallowed tags", () => {
    const input =
      '<p onclick="x()">hi<script>alert(1)</script><a href="https://evil">link</a><img src=x><code>c</code></p>';
    const out = sanitizeDocumentHtml(input);
    expect(out).not.toContain("script");
    expect(out).not.toContain("alert");
    expect(out).not.toContain("onclick");
    expect(out).not.toContain("href");
    expect(out).not.toContain("<a");
    expect(out).not.toContain("<img");
    expect(out).not.toContain("<code");
    expect(out).toContain("hi");
    expect(out).toContain("link");
  });

  it("demotes h4-h6 to h3 and normalizes b/i", () => {
    expect(sanitizeDocumentHtml("<h4>sub</h4><b>b</b><i>i</i>")).toBe(
      "<h3>sub</h3><strong>b</strong><em>i</em>",
    );
  });

  it("drops attributes entirely", () => {
    expect(sanitizeDocumentHtml('<p style="color:red" class="x">t</p>')).toBe("<p>t</p>");
  });
});
