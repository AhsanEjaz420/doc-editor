import { describe, expect, it } from "vitest";

import { HttpError } from "../errors";
import { fileToHtml, importFile, literalListsToLists, plainTextToHtml, suggestedTitle } from "./convert";
import { validateUpload } from "./limits";

describe("validateUpload", () => {
  it("accepts supported types within the size limit", () => {
    expect(validateUpload("notes.txt", 100)).toBe(".txt");
    expect(validateUpload("README.MD", 100)).toBe(".md");
    expect(validateUpload("report.docx", 100)).toBe(".docx");
  });

  it("rejects unsupported extensions", () => {
    expect(() => validateUpload("evil.exe", 10)).toThrow(HttpError);
    expect(() => validateUpload("noext", 10)).toThrow(HttpError);
  });

  it("rejects empty and oversized files", () => {
    expect(() => validateUpload("a.txt", 0)).toThrow(HttpError);
    expect(() => validateUpload("a.txt", 5 * 1024 * 1024)).toThrowError(/4 MB/);
  });
});

describe("plainTextToHtml", () => {
  it("turns blank-line-separated blocks into paragraphs", () => {
    expect(plainTextToHtml("one\n\ntwo\nline")).toBe("<p>one</p><p>two<br>line</p>");
  });

  it("escapes HTML in text", () => {
    expect(plainTextToHtml("<script>x</script>")).toBe("<p>&lt;script&gt;x&lt;/script&gt;</p>");
  });
});

describe("fileToHtml", () => {
  it("converts markdown with headings, lists and inline marks", async () => {
    const html = await fileToHtml(".md", new TextEncoder().encode("# Title\n\n- a\n- b\n\n**bold**"));
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<li>a</li>");
    expect(html).toContain("<strong>bold</strong>");
  });

  it("rejects a .docx without the ZIP signature", async () => {
    await expect(fileToHtml(".docx", new TextEncoder().encode("not a zip"))).rejects.toThrow(HttpError);
  });
});

describe("literalListsToLists", () => {
  it("groups consecutive bullet paragraphs into a list", () => {
    expect(literalListsToLists("<p>• one</p><p>• two</p><p>tail</p>")).toBe(
      "<ul><li>one</li><li>two</li></ul><p>tail</p>",
    );
  });

  it("groups numbered paragraphs into an ordered list", () => {
    expect(literalListsToLists("<p>1. first</p><p>2) second</p>")).toBe(
      "<ol><li>first</li><li>second</li></ol>",
    );
  });

  it("keeps inline markup inside items and splits on type change", () => {
    expect(literalListsToLists("<p>• <strong>a</strong></p><p>- b</p><p>1. c</p>")).toBe(
      "<ul><li><strong>a</strong></li><li>b</li></ul><ol><li>c</li></ol>",
    );
  });

  it("leaves normal paragraphs alone", () => {
    expect(literalListsToLists("<p>hello</p><p>world</p>")).toBe("<p>hello</p><p>world</p>");
  });
});

describe("suggestedTitle", () => {
  it("prefers the first h1 text", () => {
    expect(suggestedTitle("<h1>Hello <strong>World</strong></h1><p>x</p>", "file.txt")).toBe("Hello World");
  });

  it("falls back to a cleaned filename", () => {
    expect(suggestedTitle("<p>no heading</p>", "my-cool_doc.txt")).toBe("my cool doc");
  });
});

describe("importFile", () => {
  it("produces sanitized html and a title end-to-end for txt", async () => {
    const result = await importFile("note.txt", new TextEncoder().encode("hello"));
    expect(result.suggestedTitle).toBe("note");
    expect(result.contentHtml).toBe("<p>hello</p>");
  });
});
