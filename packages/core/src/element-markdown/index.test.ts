import { describe, expect, it } from "vitest";
import { formatElementMarkdown, type ElementMarkdownInput } from ".";

const input: ElementMarkdownInput = {
  pageUrl: "https://example.test/",
  pageTitle: "Example",
  viewport: { width: 800, height: 600 },
  selector: "#hero",
  path: "main > h1#hero",
  tag: "h1",
  id: "hero",
  classes: ["title"],
  text: "Hello world",
  html: '<h1 id="hero">Hello world</h1>',
  rect: { x: 10, y: 20, width: 200, height: 40 },
  styles: { display: "block" },
  attributes: { id: "hero" },
};

describe("formatElementMarkdown", () => {
  it("formats the full element", () => {
    expect(formatElementMarkdown(input)).toBe(
      [
        "# Element: h1#hero.title",
        "Page URL: https://example.test/\nPage title: Example\nViewport: 800x600\nSelector: `#hero`\nPath: main > h1#hero\nSize: 200x40\nPosition: 10, 20",
        "## Attributes\n- id: hero",
        "## Styles\n- display: block",
        "## Text\n> Hello world",
        '## HTML\n```html\n<h1 id="hero">Hello world</h1>\n```',
      ].join("\n\n"),
    );
  });
  it("omits empty sections", () => {
    const result = formatElementMarkdown({
      ...input,
      text: "",
      html: "",
      styles: {},
      attributes: {},
    });
    expect(result).not.toMatch(/## (Text|HTML|Styles|Attributes)/);
  });
  it("escapes backticks in selectors and HTML", () => {
    const result = formatElementMarkdown({ ...input, selector: "`hero`", html: "<p>```</p>" });
    expect(result).toContain("Selector: `` `hero` ``");
    expect(result).toContain("````html\n<p>```</p>\n````");
  });
  it("caps HTML while keeping the fence closed", () => {
    const result = formatElementMarkdown({ ...input, html: "x".repeat(13000) });
    expect(result).toHaveLength(12000);
    expect(result.endsWith("\n```")).toBe(true);
    expect((result.match(/^`{3,}(?:html)?$/gm) ?? []).length % 2).toBe(0);
  });
  it("caps non-HTML output including the suffix", () => {
    const result = formatElementMarkdown({ ...input, text: "x".repeat(13000) });
    expect(result).toHaveLength(12000);
    expect(result.endsWith("\n\n…truncated")).toBe(true);
  });
});
