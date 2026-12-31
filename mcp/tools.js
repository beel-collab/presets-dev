import { getFile, getJson, getPieces, Problem, site } from "./library.js";
import { search } from "./search.js";

const kinds = ["component", "block", "screen"];
const plural = { component: "Components", block: "Blocks", screen: "Screens" };
const runners = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" };
/** Source code beyond this many letters is only named, so one answer never fills the context of the agent. */
const mostCode = 40_000;

const kind = { type: "string", enum: kinds, description: "Only this kind. A component is one small part, a block is one section of a page, a screen is a whole page." };
const pieceName = "such as date-picker";
// Nothing here changes a file or runs a command.
const annotations = { readOnlyHint: true, openWorldHint: false };

/** What clients show to the agent. */
export const tools = [
  {
    name: "search_components",
    title: "Search presets.dev",
    description:
      "Find ready-made React UI in presets.dev by what it should do. Use it before you write a component, a page section or a page of your own. Plain words work, such as “something to pick a date and time”. Returns the best pieces first, each with its name and when to use it.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What the piece should do, in a few words." },
        kind,
        limit: { type: "integer", minimum: 1, maximum: 20, description: "The most results to return. 6 if left out." },
      },
      required: ["query"],
    },
    annotations,
  },
  {
    name: "list_components",
    title: "List presets.dev",
    description:
      "See what presets.dev has. Without a filter it returns every name by group, which is short. With a kind or a group it also says what each piece does. To find one thing, search_components is quicker.",
    inputSchema: {
      type: "object",
      properties: { kind, group: { type: "string", description: "Only this group, such as Forms, Charts or AI." } },
    },
    annotations,
  },
  {
    name: "get_component",
    title: "Read about a piece",
    description:
      "Read the page of one component, block or screen before you use it: when to use it and when not to, notes on common mistakes, parts and props, keyboard and accessibility. Code is left out unless you ask for it. You do not need the source to install a piece.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: `The name of the piece, ${pieceName}.` },
        code: {
          type: "string",
          enum: ["none", "examples", "source"],
          description: "“examples” adds code that shows how to use it. “source” returns only its files, to read or copy by hand. “none” if left out.",
        },
        file: { type: "string", description: "With code “source”: only this file, such as date-picker.tsx." },
      },
      required: ["name"],
    },
    annotations,
  },
  {
    name: "get_install_command",
    title: "Get the install command",
    description:
      "Get the one command that adds one or more pieces to the project, and the files it writes. This tool does not run it. Run it yourself in the root of the project.",
    inputSchema: {
      type: "object",
      properties: {
        names: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 20, description: `The names of the pieces, ${pieceName}.` },
        package_manager: { type: "string", enum: Object.keys(runners), description: "The one the project uses. npm if left out." },
      },
      required: ["names"],
    },
    annotations,
  },
  {
    name: "get_skill",
    title: "Get the guide for agents",
    description:
      "Read how to build with presets.dev from start to end: set up the project, pick, install, replace the sample content, and check. Read it once before the first piece in a project.",
    inputSchema: { type: "object", properties: {} },
    annotations,
  },
];

/** Checks the input against the parts of JSON Schema that the tools above use. */
function check(value, schema, where) {
  if (schema.type === "array") {
    if (!Array.isArray(value) || value.length < schema.minItems || value.length > schema.maxItems) throw new Problem(`${where} must be a list of ${schema.minItems} to ${schema.maxItems}.`);
    for (const item of value) check(item, schema.items, `Each of ${where}`);
  } else if (schema.type === "integer") {
    if (!Number.isInteger(value) || value < schema.minimum || value > schema.maximum) throw new Problem(`${where} must be a whole number from ${schema.minimum} to ${schema.maximum}.`);
  } else if (typeof value !== "string" || !value.trim()) throw new Problem(`${where} must be text.`);
  else if (value.length > 500) throw new Problem(`${where} is too long. Use a few words.`);
  else if (schema.enum && !schema.enum.includes(value)) throw new Problem(`${where} must be one of: ${schema.enum.join(", ")}.`);
}

function checkInput({ properties, required = [] }, input) {
  for (const key of required) if (input[key] === undefined) throw new Problem(`${key} is missing.`);
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(properties, key)) throw new Problem(`${key} is not known. This tool takes: ${Object.keys(properties).join(", ") || "nothing"}.`);
    check(value, properties[key], key);
  }
}

const firstSentence = (text) => text.match(/^.+?[.!?](?= |$)/)?.[0] ?? text;
const list = (items) => items.map((item) => `- ${item}`).join("\n");

/** Agents also write DatePicker, @presets/date-picker or the whole address. */
const toName = (text) =>
  text
    .trim()
    .replace(/^.*\//, "")
    .replace(/\.(json|md|tsx)$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();

/** Only names from our own list ever get into an address or a command. */
function find(pieces, text) {
  const name = toName(text);
  const piece = pieces.find((one) => one.name === name);
  if (piece) return piece;
  const near = search(pieces, name.replaceAll("-", " ")).pieces.slice(0, 4);
  const hint = near.length > 0 ? `Did you mean: ${near.map((one) => one.name).join(", ")}?` : "Call search_components with a few words about what it should do.";
  throw new Problem(`There is no piece named ${JSON.stringify(text)}. ${hint}`);
}

async function searchPieces({ query, kind, limit = 6 }, signal) {
  const pieces = (await getPieces(signal)).filter((piece) => !kind || piece.kind === kind);
  const { close, pieces: found } = search(pieces, query);
  if (found.length === 0) {
    return `Nothing in presets.dev${kind ? ` of the kind ${kind}` : ""} fits “${query}”. Try other words for what it does, or call list_components to see all names. If there is really nothing, build it from smaller pieces, such as card, button and field.`;
  }
  const shown = found.slice(0, close ? limit : Math.min(limit, 4));
  const rows = shown.map(({ name, kind, description, use }) => `**${name}** (${kind}): ${description}${use && `\n  Use it for: ${firstSentence(use)}`}`);
  const top = close ? "" : `No piece is a clear fit for “${query}”. These only have a part of it in common, so check before you use one:\n\n`;
  return `${top}${list(rows)}\n\nNext: get_component with the name you pick. Read “When not to use” first.`;
}

async function listPieces({ kind, group }, signal) {
  const all = await getPieces(signal);
  const wanted = all.filter((piece) => (!kind || piece.kind === kind) && (!group || piece.group.toLowerCase() === group.trim().toLowerCase()));
  if (wanted.length === 0) {
    const groups = [...new Set(all.filter((piece) => !kind || piece.kind === kind).map((piece) => piece.group))].filter(Boolean);
    throw new Problem(`There is no group ${JSON.stringify(group)}${kind ? ` with a ${kind} in it` : ""}. ${groups.length > 0 ? `The groups are: ${groups.join(", ")}.` : "Screens have no groups. Leave group out."}`);
  }
  const parts = kinds.flatMap((one) => {
    const pieces = wanted.filter((piece) => piece.kind === one);
    if (pieces.length === 0) return [];
    const groups = [...new Set(pieces.map((piece) => piece.group))].map((title) => {
      const inside = pieces.filter((piece) => piece.group === title);
      if (kind || group) return `${title && `### ${title}\n`}${list(inside.map(({ name, description }) => `${name}: ${description}`))}`;
      return `${title && `${title}: `}${inside.map(({ name }) => name).join(", ")}`;
    });
    return `## ${plural[one]} (${pieces.length})\n${groups.join("\n")}`;
  });
  return parts.join("\n\n");
}

/** Cuts a page at its headings. Lines that look like a heading inside code do not count. */
function toSections(page) {
  const sections = [{ title: "", lines: [] }];
  let fence = "";
  for (const line of page.split("\n")) {
    const mark = line.match(/^`{3,}/)?.[0];
    if (!fence && mark) fence = mark;
    else if (fence && line.trim() === fence) fence = "";
    if (!fence && line.startsWith("## ")) sections.push({ title: line.slice(3), lines: [] });
    sections.at(-1).lines.push(line);
  }
  return sections.map(({ title, lines }) => ({ title, text: lines.join("\n").trim() }));
}

async function readPiece({ name, code = "none", file }, signal) {
  const piece = find(await getPieces(signal), name);
  if (code === "source") return readSource(piece, file, signal);
  if (file) throw new Problem("file only works together with code “source”.");

  const sections = toSections(await getFile(`${piece.path}.md`, signal));
  const isCode = ({ title }) => title === "Examples" || title.startsWith("Source of ");
  if (code === "none") {
    const page = sections.filter((section) => !isCode(section)).map(({ text }) => text);
    const examples = sections.some(({ title }) => title === "Examples");
    return `${page.join("\n\n")}\n\nNext: get_install_command. ${examples ? "For code that shows how to use it, call get_component again with code “examples”." : "Its sample content is at the top of its file."}`;
  }
  const examples = sections.filter(({ title }) => title === "Examples" || title === "Use it").map(({ text }) => text);
  return examples.join("\n\n") || `${piece.name} has no examples. Read its page with code “none”.`;
}

async function readSource({ name }, file, signal) {
  const item = await getJson(`/r/${name}.json`, signal);
  const files = (item.files ?? []).map(({ target, path, content }) => ({ name: String(target ?? path).split("/").at(-1), content: String(content ?? "") }));
  const names = files.map((one) => one.name).join(", ");
  const wanted = file ? files.filter((one) => one.name === file.split("/").at(-1)) : files;
  if (wanted.length === 0) throw new Problem(file ? `${name} has no file ${JSON.stringify(file)}. Its files are: ${names}.` : `${name} has no files.`);

  let room = mostCode;
  const shown = [];
  const left = [];
  for (const one of wanted) {
    // The first file always comes, however long it is.
    if (shown.length > 0 && one.content.length > room) left.push(one.name);
    else {
      room -= one.content.length;
      // Four marks, because the code itself can have three.
      shown.push(`## components/presets/${one.name}\n\n\`\`\`\`${one.name.split(".").at(-1)}\n${one.content.trim()}\n\`\`\`\``);
    }
  }
  if (left.length > 0) shown.push(`Left out, to keep this short: ${left.join(", ")}. Ask for one with file.`);
  return shown.join("\n\n");
}

/** Everything the command writes: the pieces, and the pieces they are made of. */
function withParts(items, names) {
  const byName = new Map(items.map((item) => [item.name, item]));
  const all = new Set(names);
  for (const name of all) {
    for (const other of byName.get(name)?.registryDependencies ?? []) {
      const part = String(other).match(/\/r\/([a-z0-9-]+)\.json$/)?.[1];
      if (part) all.add(part);
    }
  }
  return [...all].flatMap((name) => byName.get(name) ?? []);
}

async function getCommand({ names, package_manager = "npm" }, signal) {
  const pieces = await getPieces(signal);
  const wanted = [...new Map(names.map((name) => find(pieces, name)).map((piece) => [piece.name, piece])).values()];
  const { items } = await getJson("/r/registry.json", signal);
  if (!Array.isArray(items)) throw new Problem(`${site}/r/registry.json is not the list that was expected. Try again later.`);

  const added = withParts(items, wanted.map(({ name }) => name));
  const files = added.flatMap((item) => (item.files ?? []).map(({ target, path }) => String(target ?? path).split("/").at(-1)));
  const hasSamples = wanted.some(({ kind }) => kind !== "component");
  const notes = [
    "The project needs a components.json file. If it has none, run get_skill first and follow its step Install.",
    "If one of these files is already there, someone may have changed it. Ask before you add --overwrite.",
    hasSamples && "The names, prices and links in the examples, and at the top of a few blocks, are made up. Replace all of them.",
    added.some(({ name }) => name === "toast") && "Put one <Toaster /> from @/components/presets/toast in the layout, or messages will not show.",
  ].filter(Boolean);
  return `Run this in the root of the project:

\`\`\`bash
${runners[package_manager]} shadcn@latest add --yes ${wanted.map(({ name }) => `${site}/r/${name}.json`).join(" ")}
\`\`\`

It writes ${files.length} ${files.length === 1 ? "file" : "files"} to components/presets: ${files.join(", ")}.

${list(notes)}`;
}

const actions = {
  search_components: searchPieces,
  list_components: listPieces,
  get_component: readPiece,
  get_install_command: getCommand,
  get_skill: (_, signal) => getFile("/.well-known/agent-skills/presets-dev/SKILL.md", signal),
};

/** Runs one tool. What goes wrong comes back as text, so the agent can read it and try something else. */
export async function callTool(name, input, signal) {
  const say = (text) => ({ content: [{ type: "text", text }] });
  try {
    checkInput(tools.find((tool) => tool.name === name).inputSchema, input);
    return say(await actions[name](input, signal));
  } catch (error) {
    if (!(error instanceof Problem)) throw error;
    return { ...say(error.message), isError: true };
  }
}
