export interface ElementMarkdownInput {
  pageUrl: string;
  pageTitle: string;
  viewport: { width: number; height: number };
  selector: string;
  path: string;
  tag: string;
  id: string | null;
  classes: string[];
  text: string;
  html: string;
  rect: { x: number; y: number; width: number; height: number };
  styles: Record<string, string>;
  attributes: Record<string, string>;
}

function longestBacktickRun(value: string): number {
  return Math.max(0, ...(value.match(/`+/g) ?? []).map((run) => run.length));
}

function inlineCode(value: string): string {
  const fence = "`".repeat(longestBacktickRun(value) + 1);
  const pad = value.startsWith("`") || value.endsWith("`") ? " " : "";
  return `${fence}${pad}${value}${pad}${fence}`;
}

function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function list(title: string, values: Record<string, string>): string {
  const entries = Object.entries(values).filter(([, value]) => value !== "");
  return entries.length === 0
    ? ""
    : `## ${title}\n${entries.map(([key, value]) => `- ${key}: ${oneLine(value)}`).join("\n")}`;
}

export function formatElementMarkdown(input: ElementMarkdownInput): string {
  const { rect, viewport } = input;
  const fence = "`".repeat(Math.max(3, longestBacktickRun(input.html) + 1));
  const output = [
    `# Element: ${input.tag}${input.id ? `#${input.id}` : ""}${input.classes.map((name) => `.${name}`).join("")}`,
    [
      input.pageUrl && `Page URL: ${oneLine(input.pageUrl)}`,
      input.pageTitle && `Page title: ${oneLine(input.pageTitle)}`,
      `Viewport: ${String(viewport.width)}x${String(viewport.height)}`,
      input.selector && `Selector: ${inlineCode(input.selector)}`,
      input.path && `Path: ${oneLine(input.path)}`,
      `Size: ${String(rect.width)}x${String(rect.height)}`,
      `Position: ${String(rect.x)}, ${String(rect.y)}`,
    ]
      .filter(Boolean)
      .join("\n"),
    list("Attributes", input.attributes),
    list("Styles", input.styles),
    input.text && `## Text\n> ${oneLine(input.text)}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  const suffix = "\n\n…truncated";
  if (output.length > 12000) return output.slice(0, 12000 - suffix.length) + suffix;
  if (!input.html) return output;
  const opening = `\n\n## HTML\n${fence}html\n`;
  const closing = `\n${fence}`;
  const available = 12000 - output.length - opening.length - closing.length;
  if (available < 0) return output.slice(0, 12000 - suffix.length) + suffix;
  return output + opening + input.html.slice(0, available) + closing;
}
