export type TokenKind = "plain" | "comment" | "string" | "keyword" | "number" | "name" | "punctuation";
export interface Token {
  kind: TokenKind;
  text: string;
}

/** What to match, what it is, and what comes next: go into a mode, go back with "pop", or trade this mode for another with "=mode". */
type Rule = [match: RegExp, kind: TokenKind, next?: string];

const words = (list: string) => new RegExp(`(?:${list.trim().split(/\s+/).join("|")})(?![\\w$-])`, "y");
const symbols: Rule = [/[^\w\s"'`$#@]/y, "punctuation"];
const rest: Rule = [/[\w$]+|\s+|./y, "plain"];
const quotes: Rule = [/"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?/y, "string"];
const number: Rule = [/#[\da-f]{3,8}\b|\b\d[\w.%]*/iy, "number"];

const js: Rule[] = [
  [/\/\/.*/y, "comment"],
  [/\/\*/y, "comment", "comment"],
  [/`/y, "string", "template"],
  quotes,
  // A slash starts a pattern only where a value can start. Elsewhere it divides.
  [/(?<=(?:^|[=(,:[!&|?{};]|=>|return)\s*)\/(?![*/])(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\[])+\/[a-z]*/y, "string"],
  [/(?<=\.)[\w$]+(?=\s*\()/y, "name"],
  [/(?<=\.)[\w$]+/y, "plain"],
  // Object keys may be named like keywords.
  [/[\w$]+(?=\??:\s)/y, "plain"],
  [
    words(
      "abstract as async await break case catch class const continue declare default delete do else enum export extends false finally for from function if implements import in instanceof interface keyof let new null of private protected public readonly return satisfies static super switch this throw true try type typeof undefined var void while yield",
    ),
    "keyword",
  ],
  [/\d[\w.]*/y, "number"],
  [/[\w$]+(?=\s*(?:<[\w\s,[\]|.]*>)?\()/y, "name"],
  [/\{/y, "punctuation", "self"],
  [/\}/y, "punctuation", "pop"],
  symbols,
  rest,
];
const element: Rule = [/<[A-Za-z][\w.:-]*(?=[\s/>]|$)(?!\s+extends\b)/y, "name", "tag"];

const modes: Record<string, Rule[]> = {
  js,
  jsx: [
    [/(?<=(?:^|[=(,:[!&|?{};>]|=>|return)\s*)<(?=>)/y, "punctuation", "tag"],
    [new RegExp(`(?<=(?:^|[=(,:[!&|?{};>]|=>|return)\\s*)${element[0].source}`, "y"), "name", "tag"],
    ...js,
  ],
  tag: [
    [/\/>/y, "name", "pop"],
    [/>/y, "name", "=children"],
    [/\{/y, "punctuation", "jsx"],
    quotes,
    symbols,
    [/[\w-]+|\s+|./y, "plain"],
  ],
  children: [
    [/<\/[\w.:-]*\s*>/y, "name", "pop"],
    [/<(?=>)/y, "name", "tag"],
    element,
    [/\{/y, "punctuation", "jsx"],
    [/[^<{]+|./y, "plain"],
  ],
  comment: [
    [/.*?\*\//y, "comment", "pop"],
    [/.+/y, "comment"],
  ],
  template: [
    [/`/y, "string", "pop"],
    [/\$\{/y, "punctuation", "js"],
    [/(?:\\.|\$(?!\{)|[^`\\$])+|\\/y, "string"],
  ],
  json: [
    [/\/\/.*/y, "comment"],
    [/\/\*/y, "comment", "comment"],
    [/"(?:\\.|[^"\\])*"(?=\s*:)/y, "name"],
    quotes,
    [words("true false null"), "keyword"],
    [/-?\d[\w.+-]*/y, "number"],
    symbols,
    rest,
  ],
  css: [
    [/\/\*/y, "comment", "comment"],
    quotes,
    [/@[\w-]+|!important/y, "keyword"],
    [/[\w-]+(?=\s*:(?!:)[^{]*(?:[;}]|$))/y, "name"],
    number,
    [/-?\.?\d[\w.%]*/y, "number"],
    [/[.#&]?-*[A-Za-z][\w-]*/y, "plain"],
    symbols,
    rest,
  ],
  html: [
    [/<!--/y, "comment", "note"],
    [/<!\w+[^>]*>?/y, "comment"],
    [/<script\b/iy, "name", "scriptTag"],
    [/<style\b/iy, "name", "styleTag"],
    [/<\/?[A-Za-z][\w:-]*/y, "name", "htmlTag"],
    [/&#?\w+;/y, "number"],
    [/[^<&]+|./y, "plain"],
  ],
  note: [
    [/.*?-->/y, "comment", "pop"],
    [/.+/y, "comment"],
  ],
  htmlTag: [[/\/?>/y, "name", "pop"], quotes, symbols, [/[\w-]+|\s+|./y, "plain"]],
  scriptTag: [[/>/y, "name", "=script"], quotes, symbols, [/[\w-]+|\s+|./y, "plain"]],
  styleTag: [[/>/y, "name", "=style"], quotes, symbols, [/[\w-]+|\s+|./y, "plain"]],
  bash: [
    [/(?<=^|\s)#.*/y, "comment"],
    [/"/y, "string", "double"],
    [/'/y, "string", "single"],
    [/\$\{[^}]*\}?|\$[\w@#?*!$]/y, "number"],
    [words("if then elif else fi for while until do done case esac in function return export local set source"), "keyword"],
    [/(?<=^\s*)\$(?=\s)/y, "comment"],
    // The first word of a command.
    [/(?<=(?:^|[|&;(]|\bdo|\bthen)\s*(?:\$\s+)?)[\w./~-]+(?![\w=])/y, "name"],
    [/[\w./:@%+=~-]+/y, "plain"],
    symbols,
    rest,
  ],
  double: [
    [/"/y, "string", "pop"],
    [/\$\{[^}]*\}?|\$\w+/y, "number"],
    [/(?:\\.|[^"\\$])+|./y, "string"],
  ],
  single: [
    [/'/y, "string", "pop"],
    [/[^']+/y, "string"],
  ],
  python: [
    [/#.*/y, "comment"],
    [/[rbfu]{0,2}"""/iy, "string", "longDouble"],
    [/[rbfu]{0,2}'''/iy, "string", "longSingle"],
    [/[rbfu]{0,2}(?:"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?)/iy, "string"],
    [/@[\w.]+/y, "name"],
    [/(?<=\.)[\w]+(?=\()/y, "name"],
    [/(?<=\.)[\w]+/y, "plain"],
    [
      words(
        "and as assert async await break case class continue def del elif else except False finally for from global if import in is lambda match None nonlocal not or pass raise return self True try while with yield",
      ),
      "keyword",
    ],
    [/\d[\w.]*/y, "number"],
    [/\w+(?=\()/y, "name"],
    symbols,
    rest,
  ],
  longDouble: [
    [/.*?"""/y, "string", "pop"],
    [/.+/y, "string"],
  ],
  longSingle: [
    [/.*?'''/y, "string", "pop"],
    [/.+/y, "string"],
  ],
  plain: [[/.+/y, "plain"]],
};
modes.script = [[/(?=<\/script)/iy, "plain", "pop"], ...js];
modes.style = [[/(?=<\/style)/iy, "plain", "pop"], ...modes.css];

const languages: Record<string, string> = {
  ts: "js", typescript: "js", mts: "js",
  js: "jsx", javascript: "jsx", mjs: "jsx", jsx: "jsx", tsx: "jsx",
  json: "json", jsonc: "json",
  css: "css", scss: "css",
  html: "html", xml: "html", svg: "html", vue: "html",
  bash: "bash", sh: "bash", shell: "bash", zsh: "bash",
  python: "python", py: "python",
};

function readLine(text: string, start: string[]) {
  const tokens: Token[] = [];
  const stack = [...start];
  let at = 0;
  while (at < text.length) {
    const mode = stack[stack.length - 1];
    for (const [match, kind, next] of modes[mode]) {
      match.lastIndex = at;
      const found = match.exec(text)?.[0];
      if (found === undefined) continue;
      if (next === "pop") {
        if (stack.length > 1) stack.pop();
      } else if (next?.startsWith("=")) stack[stack.length - 1] = next.slice(1);
      else if (next) stack.push(next === "self" ? mode : next);
      if (!found) break;
      const last = tokens[tokens.length - 1];
      if (last?.kind === kind) last.text += found;
      else tokens.push({ kind, text: found });
      at += found.length;
      break;
    }
  }
  return { text, tokens, end: stack };
}

export type CodeLine = ReturnType<typeof readLine>;

/**
 * Returns a function that splits code into lines and tokens.
 * It keeps the lines that did not change, so code that is still being written costs one line at a time.
 */
export function createHighlighter() {
  let known: CodeLine[] = [];
  let knownMode = "";
  return (code: string, lang = "") => {
    const mode = languages[lang.toLowerCase()] ?? "plain";
    const texts = code.replace(/\r?\n$/, "").split(/\r?\n/);
    let same = 0;
    if (mode === knownMode) while (same < texts.length && known[same]?.text === texts[same]) same++;
    const lines = known.slice(0, same);
    for (const text of texts.slice(same)) lines.push(readLine(text, lines[lines.length - 1]?.end ?? [mode]));
    known = lines;
    knownMode = mode;
    return lines;
  };
}
