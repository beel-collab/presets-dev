export interface EnvFile {
  /** Each name once, with the line it was on. */
  found: { name: string; value: string; line: number }[];
  /** Lines that could not be read. The text never contains a value. */
  problems: { line: number; text: string }[];
}

const escapes: Record<string, string> = { n: "\n", r: "\r", t: "\t" };

/** Where a quoted text ends. Only double quotes know a backslash in front of a quote. */
function findQuote(text: string, quote: string, from: number) {
  for (let at = from; at < text.length; at++) {
    if (quote === '"' && text[at] === "\\") at++;
    else if (text[at] === quote) return at;
  }
  return -1;
}

/**
 * Reads the text of a .env file.
 * - Empty lines and lines that start with # are left out, and so is "export" in front of a name.
 * - Only the first = splits a line. All others belong to the value.
 * - Without quotes, a value ends at a # that has a space in front of it. "abc#1" keeps its #.
 * - Quoted values keep spaces and #, and can have several lines. Only double quotes turn \n into a new line.
 */
export function readEnvFile(input: string): EnvFile {
  const text = input.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const found = new Map<string, { name: string; value: string; line: number }>();
  const problems: EnvFile["problems"] = [];
  let line = 0;

  for (let start = 0; start <= text.length; ) {
    line++;
    const lineEnd = text.indexOf("\n", start);
    let end = lineEnd < 0 ? text.length : lineEnd;
    const raw = text.slice(start, end);
    const head = /^\s*(?:export\s+)?([^\s=#]+)\s*=[^\S\n]*/.exec(raw);
    const first = line;

    if (!raw.trim() || raw.trim().startsWith("#")) {
      // Nothing to read here.
    } else if (!head) {
      problems.push({ line, text: raw.includes("=") ? "This name cannot be used." : "There is no = in this line." });
    } else if (!/^[A-Za-z_][\w.-]*$/.test(head[1])) {
      problems.push({ line, text: "The name can only have letters, numbers and _." });
    } else {
      const from = start + head[0].length;
      const quote = text[from];
      let value: string | undefined;

      if (from < end && /["'`]/.test(quote)) {
        const close = findQuote(text, quote, from + 1);
        if (close < 0) problems.push({ line, text: "The quote is never closed." });
        else {
          const next = text.indexOf("\n", close);
          end = next < 0 ? text.length : next;
          const inside = text.slice(from + 1, close);
          line += inside.split("\n").length - 1;
          if (/^\s*(#.*)?$/.test(text.slice(close + 1, end))) value = quote === '"' ? inside.replace(/\\([nrt"\\$])/g, (_, sign) => escapes[sign] ?? sign) : inside;
          else problems.push({ line, text: "There is more text after the closing quote." });
        }
      } else value = raw.slice(head[0].length).replace(/(^|\s+)#.*$/, "").trim();

      if (value !== undefined) {
        const before = found.get(head[1]);
        if (before) problems.push({ line: first, text: `${head[1]} is also in line ${before.line}. This one counts.` });
        found.delete(head[1]);
        found.set(head[1], { name: head[1], value, line: first });
      }
    }
    start = end + 1;
  }
  return { found: [...found.values()], problems };
}
