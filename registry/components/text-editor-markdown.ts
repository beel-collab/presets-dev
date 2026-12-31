const escapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (sign) => escapes[sign]);

/** Only addresses that cannot run code. */
export function safeUrl(address: string) {
  const url = address.trim();
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url)) return url;
  if (/^[^\s@:/]+@[^\s@]+\.[a-z]{2,}$/i.test(url)) return `mailto:${url}`;
  if (/^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/i.test(url)) return `https://${url}`;
  return undefined;
}

function inlineToHtml(source: string): string {
  const kept: string[] = [];
  const keep = (html: string) => `\u0001${kept.push(html) - 1}\u0002`;
  const text = source
    .replace(/[\u0001\u0002]/g, "")
    .replace(/\\\n| {2,}\n/g, () => keep("<br>"))
    .replace(/`([^`\n]+)`/g, (_, code: string) => keep(`<code>${escapeHtml(code)}</code>`))
    .replace(/\\([\\`*_[\](){}#+\-.!~<>|])/g, (_, sign: string) => keep(escapeHtml(sign)))
    .replace(/\[([^\]\n]+)\]\(([^()\s]*(?:\([^()\s]*\)[^()\s]*)*)\)/g, (all, words: string, address: string) => {
      const url = safeUrl(address);
      return url ? `${keep(`<a href="${escapeHtml(url)}">`)}${words}${keep("</a>")}` : all;
    });
  let html = escapeHtml(text)
    .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, "<strong>$1</strong>")
    .replace(/~~(?=\S)([\s\S]*?\S)~~/g, "<s>$1</s>")
    .replace(/\*(?=\S)([\s\S]*?\S)\*/g, "<em>$1</em>")
    .replace(/(^|[^\w])_(?=\S)([\s\S]*?\S)_(?!\w)/g, "$1<em>$2</em>")
    .replace(/\n/g, " ");
  // Kept parts can hold others, such as code in a link.
  while (html.includes("\u0001")) html = html.replace(/\u0001(\d+)\u0002/g, (_, index: string) => kept[Number(index)]);
  return html;
}

const listLine = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;

function listToHtml(lines: string[]): string {
  const [, space, sign] = lines[0].match(listLine) ?? [];
  const tag = /\d/.test(sign) ? "ol" : "ul";
  const items: { text: string; inner: string[] }[] = [];
  for (const line of lines) {
    const found = line.match(listLine);
    if (found && found[1].length <= space.length) items.push({ text: found[3], inner: [] });
    else items[items.length - 1].inner.push(line);
  }
  const html = items.map(({ text, inner }) => {
    const start = inner.findIndex((line) => listLine.test(line));
    const more = (start < 0 ? inner : inner.slice(0, start)).map((line) => `\n${line.trim()}`).join("");
    return `<li>${inlineToHtml(text + more)}${start < 0 ? "" : listToHtml(inner.slice(start))}</li>`;
  });
  // A list can go on after a paragraph, so it does not always start at 1.
  const first = parseInt(sign);
  return `<${tag}${tag === "ol" && first !== 1 ? ` start="${first}"` : ""}>${html.join("")}</${tag}>`;
}

/** Markdown to safe HTML. It knows headings, lists, quotes, code, links, bold, italic and strike. HTML in the text shows as text. */
export function markdownToHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const html: string[] = [];
  let index = 0;
  const isStart = (line: string) => /^(#{1,6}\s|>|```)/.test(line) || listLine.test(line);
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index++;
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*?)\s*#*$/);
    if (heading) {
      const level = Math.min(Math.max(heading[1].length, 2), 3);
      html.push(`<h${level}>${inlineToHtml(heading[2])}</h${level}>`);
      index++;
    } else if (line.startsWith("```")) {
      const end = lines.findIndex((other, place) => place > index && other.startsWith("```"));
      const code = lines.slice(index + 1, end < 0 ? undefined : end).join("\n");
      html.push(`<pre>${escapeHtml(code) || "<br>"}</pre>`);
      index = end < 0 ? lines.length : end + 1;
    } else if (line.startsWith(">")) {
      const quote = [];
      while (index < lines.length && lines[index].startsWith(">")) quote.push(lines[index++].replace(/^> ?/, ""));
      html.push(`<blockquote>${markdownToHtml(quote.join("\n"))}</blockquote>`);
    } else if (listLine.test(line)) {
      const list = [];
      while (index < lines.length && (listLine.test(lines[index]) || /^\s+\S/.test(lines[index]))) list.push(lines[index++]);
      html.push(listToHtml(list));
    } else {
      const text = [];
      while (index < lines.length && lines[index].trim() && (!text.length || !isStart(lines[index]))) text.push(lines[index++].trimStart());
      html.push(`<p>${inlineToHtml(text.join("\n"))}</p>`);
    }
  }
  return html.join("");
}

/** The HTML of markdownToHtml for people to read: each block on its own line, and what is inside it further in. */
export function indentHtml(html: string): string {
  let result = "";
  let depth = 0;
  let last = "";
  for (const part of html.split(/(<pre>[\s\S]*?<\/pre>|<\/?(?:p|h2|h3|ul|ol|li|blockquote)\b[^>]*>)/)) {
    const tag = part.match(/^<(\/?)(pre|p|h2|h3|ul|ol|li|blockquote)\b/);
    const holdsMore = tag && /ul|ol|li|blockquote/.test(tag[2]);
    if (tag?.[1] && holdsMore) depth--;
    // Words and the end of a line of words stay where they are.
    if (tag && (!tag[1] || /^(ul|ol|blockquote)$/.test(tag[2]) || (tag[2] === "li" && /^<\/(ul|ol)/.test(last)))) result += `\n${"  ".repeat(depth)}`;
    if (tag && !tag[1] && holdsMore) depth++;
    result += part;
    if (part) last = part;
  }
  return result.trim();
}

const skipped = new Set(["SCRIPT", "STYLE", "META", "LINK", "TITLE", "HEAD", "TEMPLATE", "NOSCRIPT", "SVG", "IFRAME", "OBJECT"]);
const blocks = new Set(["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6", "UL", "OL", "LI", "BLOCKQUOTE", "PRE", "SECTION", "ARTICLE", "HEADER", "FOOTER", "MAIN", "ASIDE", "NAV", "TABLE", "TBODY", "THEAD", "TR", "HR", "FIGURE", "DL", "DT", "DD"]);

/** Puts signs around words. Spaces at the ends stay outside, because Markdown does not allow them inside. */
function wrap(text: string, sign: string) {
  const [, before, words, after] = text.match(/^(\s*)([\s\S]*?)(\s*)$/) ?? ["", "", text, ""];
  return words ? `${before}${sign}${words}${sign}${after}` : text;
}

function inlineToMarkdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? "").replace(/\u200b/g, "").replace(/[\s\u00a0]+/g, " ").replace(/([\\`*_[\]~])/g, "\\$1");
  if (!(node instanceof Element) && node.nodeType !== Node.ELEMENT_NODE) return "";
  const element = node as HTMLElement;
  const tag = element.tagName.toUpperCase();
  if (skipped.has(tag)) return "";
  if (tag === "BR") return "\\\n";
  if (tag === "CODE") {
    const code = (element.textContent ?? "").replace(/\u200b/g, "").replace(/`/g, "'");
    return code.trim() ? `\`${code}\`` : "";
  }
  const text = [...element.childNodes].map(inlineToMarkdown).join("");
  if (tag === "A") {
    const url = safeUrl(element.getAttribute("href") ?? "");
    return url && text.trim() ? wrap(text, "").replace(/^(\s*)([\s\S]*?)(\s*)$/, (_, before, words, after) => `${before}[${words}](${url.replace(/[()\s]/g, encodeURIComponent)})${after}`) : text;
  }
  // Copied text from other editors says bold and italic with styles.
  const { fontWeight, fontStyle, textDecoration } = element.style ?? {};
  const isBold = fontWeight ? fontWeight === "bold" || Number(fontWeight) >= 600 : tag === "B" || tag === "STRONG";
  const isItalic = fontStyle ? fontStyle === "italic" : tag === "I" || tag === "EM";
  const isStruck = tag === "S" || tag === "STRIKE" || tag === "DEL" || Boolean(textDecoration?.includes("line-through"));
  let result = text;
  if (isStruck) result = wrap(result, "~~");
  if (isItalic) result = wrap(result, "*");
  if (isBold) result = wrap(result, "**");
  return result;
}

/** Text at the start of a line that would become a list or a heading. */
const guard = (text: string) => text.replace(/^(\s*)([#>+-]|\d+[.)])(?=\s|$)/, (_, space: string, sign: string) => `${space}${sign.length > 1 ? `${sign.slice(0, -1)}\\${sign.slice(-1)}` : `\\${sign}`}`);
const tidy = (text: string) =>
  text
    .replace(/(\\\n)+\s*$/, "")
    // Two bold parts next to each other are one.
    .replace(/\*\*\*\*/g, "")
    .trim();

/** The box of a task, such as [ ] or [x], stays a box. */
const task = (text: string) => text.replace(/^\\\[([ xX])\\\](?=\s|$)/, "[$1]");

function listToMarkdown(list: Element, depth: string): string {
  let number = Number(list.getAttribute("start") ?? 1) - 1;
  const lines: string[] = [];
  for (const item of list.children) {
    const tag = item.tagName.toUpperCase();
    // Browsers sometimes put an inner list next to its item instead of inside.
    if (tag === "UL" || tag === "OL") {
      lines.push(listToMarkdown(item, `${depth}   `));
      continue;
    }
    const inner = [...item.children].filter((child) => /^(UL|OL)$/i.test(child.tagName));
    const words = [...item.childNodes].filter((child) => !inner.includes(child as Element)).map(inlineToMarkdown).join("");
    lines.push(`${depth}${list.tagName.toUpperCase() === "OL" ? `${++number}.` : "-"} ${task(tidy(words)).replace(/\n/g, `\n${depth}   `)}`);
    for (const child of inner) lines.push(listToMarkdown(child, `${depth}   `));
  }
  return lines.join("\n");
}

/** What is in an element as Markdown. Anything Markdown does not know, such as colors, is left out. Needs a browser. */
export function htmlToMarkdown(root: ParentNode): string {
  const parts: string[] = [];
  let line = "";
  function endLine() {
    const text = guard(tidy(line));
    if (text) parts.push(text);
    line = "";
  }
  for (const node of root.childNodes) {
    const element = node as HTMLElement;
    const tag = node.nodeType === Node.ELEMENT_NODE ? element.tagName.toUpperCase() : "";
    if (skipped.has(tag)) continue;
    const hasBlocks = tag !== "" && [...element.children].some((child) => blocks.has(child.tagName.toUpperCase()) || child.querySelector("p,div,h1,h2,h3,ul,ol,table"));
    if (!blocks.has(tag) && !hasBlocks) {
      line += inlineToMarkdown(node);
      continue;
    }
    endLine();
    if (/^H[1-6]$/.test(tag)) {
      const text = tidy([...element.childNodes].map(inlineToMarkdown).join("")).replace(/\\?\n/g, " ").replace(/^\*\*([\s\S]*)\*\*$/, "$1");
      if (text) parts.push(`${"#".repeat(Math.min(Math.max(Number(tag[1]), 2), 3))} ${text}`);
    } else if (tag === "UL" || tag === "OL") {
      if (element.textContent?.trim()) parts.push(listToMarkdown(element, ""));
    } else if (tag === "BLOCKQUOTE") {
      const text = htmlToMarkdown(element);
      if (text) parts.push(text.replace(/^/gm, "> ").replace(/^> $/gm, ">"));
    } else if (tag === "PRE") {
      for (const br of element.querySelectorAll("br")) if (br.nextSibling || br.previousSibling) br.replaceWith("\n");
      parts.push(`\`\`\`\n${(element.textContent ?? "").replace(/\n$/, "")}\n\`\`\``);
    } else if (tag === "TR") {
      line = [...element.children].map((cell) => tidy(inlineToMarkdown(cell))).join(" · ");
      endLine();
    } else if (hasBlocks) {
      const text = htmlToMarkdown(element);
      if (text) parts.push(text);
    } else {
      line = [...element.childNodes].map(inlineToMarkdown).join("");
      endLine();
    }
  }
  endLine();
  return parts.join("\n\n");
}
