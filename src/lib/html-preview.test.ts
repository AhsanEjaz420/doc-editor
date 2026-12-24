import { describe, expect, it } from "vitest";

import { htmlPreview } from "./html-preview";

describe("htmlPreview", () => {
  it("strips tags and collapses whitespace", () => {
    expect(htmlPreview("<h1>Hello</h1><p>some   text</p>")).toBe("Hello some text");
  });

  it("decodes entities", () => {
    expect(htmlPreview("<p>Tom &amp; Jerry &lt;3 &#169;</p>")).toBe("Tom & Jerry <3 ©");
  });

  it("returns empty string for empty input", () => {
    expect(htmlPreview("")).toBe("");
    expect(htmlPreview("<p></p>")).toBe("");
  });

  it("truncates with an ellipsis", () => {
    const long = `<p>${"word ".repeat(60)}</p>`;
    const out = htmlPreview(long, 40);
    expect(out.length).toBeLessThanOrEqual(41);
    expect(out.endsWith("…")).toBe(true);
  });
});
