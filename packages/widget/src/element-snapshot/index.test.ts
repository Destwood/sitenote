import { afterEach, describe, expect, it } from "vitest";
import { snapshotElement } from ".";

function snapshot(html: string) {
  document.body.innerHTML = html;
  const element = document.body.firstElementChild;
  if (element === null) throw new Error("Missing fixture");
  return snapshotElement(element, window);
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("snapshotElement", () => {
  it("sanitizes HTML without changing the original", () => {
    const result = snapshot(
      `<main style="color:red" onclick="bad()"><script>secret</script><style>bad</style><noscript>bad</noscript><link href="bad"><meta name="bad"><input value="secret"><input type="password" value="password"><textarea>typed secret</textarea><select value="private"><option value="private">Choice</option></select><img src="data:image/png;base64,secret" onerror="bad()" title="${"x".repeat(200)}"><svg><path d="secret" /></svg></main>`,
    );
    expect(result.html).not.toMatch(
      /script|<style|<link|<meta|onclick|onerror|style=|secret|password" value="password|value="private"/,
    );
    expect(result.html).toContain('type="password" value=""');
    expect(result.html).toContain('src="data:…"');
    expect(result.html).toContain(`title="${"x".repeat(119)}…"`);
    expect(result.html).toContain("<svg></svg>");
    expect(document.querySelector("input")?.getAttribute("value")).toBe("secret");
    expect(result.attributes).not.toHaveProperty("value");
    expect(result.text).not.toMatch(/secret|private|password/);
  });
  it("limits depth and total HTML length", () => {
    expect(snapshot("<div>".repeat(8) + "deep" + "</div>".repeat(8)).html).toBe(
      "<div>".repeat(5) + "…" + "</div>".repeat(5),
    );
    const result = snapshot(`<p>${"x".repeat(5000)}</p>`);
    expect(result.html).toHaveLength(4000);
    expect(result.html.endsWith("…")).toBe(true);
    expect(result.text).toHaveLength(300);
  });
  it("captures selector, path, metadata and safe attributes", () => {
    document.body.innerHTML =
      '<main><section class="hero extra"><a id="cta" href="/go?token=private#top"> Hello   world </a></section></main>';
    const element = document.querySelector("a");
    if (element === null) throw new Error("Missing fixture");
    const result = snapshotElement(element, window);
    expect(result.selector).toBe("#cta");
    expect(result.path).toBe("body > main > section.hero > a#cta");
    expect(result.attributes.href).toBe("/go");
    expect(result.text).toBe("Hello world");
    expect(result.pageUrl).not.toContain("#");
  });
  it("removes URL queries, hashes and srcset", () => {
    const result = snapshot(
      '<a href="/reset?token=abc#x"><img src="/image?token=abc#x" srcset="/image?token=abc 2x"><form action="/submit?token=abc#x"><button formaction="/submit?token=abc#x">Submit</button></form><video poster="/poster?token=abc#x"></video></a>',
    );
    expect(result.html).not.toMatch(/token|\?|#x|srcset/);
    expect(result.attributes.href).toBe("/reset");
    expect(JSON.stringify(result.attributes)).not.toMatch(/token|\?/);
    expect(result.html).toContain('src="/image"');
    expect(result.html).toContain('action="/submit"');
    expect(result.html).toContain('formaction="/submit"');
    expect(result.html).toContain('poster="/poster"');
  });
  it("removes the page query and hash", () => {
    const originalUrl = window.location.href;
    try {
      window.history.replaceState(null, "", "/page?token=abc#x");
      const result = snapshot("<p>Hello</p>");
      expect(result.pageUrl).toBe(`${window.location.origin}/page`);
    } finally {
      window.history.replaceState(null, "", originalUrl);
    }
  });
  it("snapshots 2000 nested divs", () => {
    const result = snapshot("<div>".repeat(2000) + "deep" + "</div>".repeat(2000));
    expect(result.html).toBe("<div>".repeat(5) + "…" + "</div>".repeat(5));
  });
});
