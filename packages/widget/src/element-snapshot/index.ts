import { buildCssSelector, buildNthPath, type ElementMarkdownInput } from "@sitenote/core";

const ATTRIBUTES = [
  "id",
  "class",
  "role",
  "aria-label",
  "href",
  "src",
  "alt",
  "title",
  "type",
  "name",
  "placeholder",
  "data-testid",
  "data-test",
];
const STYLES = [
  "display",
  "position",
  "width",
  "height",
  "margin",
  "padding",
  "color",
  "background-color",
  "font-size",
  "font-weight",
  "line-height",
  "border",
  "border-radius",
  "opacity",
  "z-index",
];
const REMOVED = new Set(["script", "style", "noscript", "link", "meta"]);

function clip(value: string, max: number): string {
  return value.length > max ? value.slice(0, max - 1) + "…" : value;
}

function sanitize(element: Element): void {
  for (const attribute of [...element.attributes]) {
    if (
      attribute.name.startsWith("on") ||
      attribute.name === "style" ||
      attribute.name === "srcset"
    ) {
      element.removeAttribute(attribute.name);
    } else {
      const value = ["href", "src", "action", "poster", "formaction"].includes(attribute.name)
        ? attribute.value.replace(/[?#][\s\S]*/, "")
        : attribute.value;
      element.setAttribute(attribute.name, clip(value.replace(/data:[^\s]*/gi, "data:…"), 120));
    }
  }
  if (["input", "textarea", "select", "option"].includes(element.localName)) {
    element.setAttribute("value", "");
  }
  if (element.localName === "textarea" || element.localName === "svg") {
    element.replaceChildren();
    return;
  }
  for (const child of [...element.children]) {
    if (REMOVED.has(child.localName)) child.remove();
    else sanitize(child);
  }
}

function limitDepth(element: Element, depth: number, source: Element): void {
  if (depth >= 5 && source.childNodes.length > 0) {
    element.textContent = "…";
    return;
  }
  for (const node of source.childNodes) {
    const child = node.cloneNode(false);
    element.appendChild(child);
    if (node.nodeType === 1) limitDepth(child as Element, depth + 1, node as Element);
  }
}

export function snapshotElement(element: Element, win: Window): ElementMarkdownInput {
  const clone = element.cloneNode(false) as Element;
  limitDepth(clone, 1, element);
  if (REMOVED.has(clone.localName)) clone.replaceChildren();
  sanitize(clone);
  const text = clip(clone.textContent.slice(0, 2000).replace(/\s+/g, " ").trim(), 300);
  const path: string[] = [];
  for (
    let node: Element | null = element;
    node !== null && path.length < 6;
    node = node.parentElement
  ) {
    path.unshift(
      `${node.localName}${node.id ? `#${node.id}` : ""}${node.classList[0] ? `.${node.classList[0]}` : ""}`,
    );
    if (node.localName === "body") break;
  }
  const attributes: Record<string, string> = {};
  for (const name of ATTRIBUTES) {
    const value = clone.getAttribute(name);
    if (value !== null) attributes[name] = value;
  }
  const computed = win.getComputedStyle(element);
  const styles: Record<string, string> = {};
  for (const name of STYLES) {
    const value = computed.getPropertyValue(name);
    if (!["auto", "normal", "none", "0px", ""].includes(value)) styles[name] = value;
  }
  const rect = element.getBoundingClientRect();
  const url = new URL(win.location.href);
  url.hash = "";
  url.search = "";
  return {
    pageUrl: url.href,
    pageTitle: win.document.title,
    viewport: { width: win.innerWidth, height: win.innerHeight },
    selector: buildCssSelector(element) || buildNthPath(element),
    path: path.join(" > "),
    tag: element.localName,
    id: element.getAttribute("id"),
    classes: [...element.classList],
    text,
    html: REMOVED.has(clone.localName) ? "" : clip(clone.outerHTML, 4000),
    rect: {
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    },
    styles,
    attributes,
  };
}
