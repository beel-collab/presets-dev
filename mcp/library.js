// Everything comes from the plain files of the website. What they say is only ever passed on as text.
const fallback = "https://presets.dev";

function readSite() {
  const value = process.env.PRESETS_URL || fallback;
  const url = URL.canParse(value) ? new URL(value) : undefined;
  if (url?.protocol === "https:" || url?.protocol === "http:") return url.origin;
  console.error(`PRESETS_URL is not a web address: ${value}`);
  process.exit(1);
}

export const site = readSite();

/** A problem the agent can read and act on. */
export class Problem extends Error {}

const keep = 10 * 60_000;
const files = new Map();

async function load(path, signal) {
  const timeout = AbortSignal.timeout(15_000);
  let response;
  try {
    response = await fetch(site + path, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
    if (response.ok) return await response.text();
  } catch (error) {
    const reason = timeout.aborted ? "no answer in 15 seconds" : (error.cause?.code ?? error.message);
    throw new Problem(`Could not reach ${site} (${reason}). Check the internet connection, then try again. Nothing was changed.`);
  }
  throw new Problem(`${site}${path} answered with error ${response.status}. Try again later.`);
}

/** One file of the website. It is kept for ten minutes, so an agent that asks a lot does not load it again and again. */
export async function getFile(path, signal) {
  const saved = files.get(path);
  if (saved && Date.now() - saved.at < keep) return saved.text;
  const text = await load(path, signal);
  files.set(path, { at: Date.now(), text });
  return text;
}

export async function getJson(path, signal) {
  const text = await getFile(path, signal);
  try {
    return JSON.parse(text);
  } catch {
    files.delete(path);
    throw new Problem(`${site}${path} is not the file that was expected. A sign-in page of the network may be in between.`);
  }
}

const kinds = { components: "component", blocks: "block", screens: "screen" };
// Names go into addresses and commands, so a line with anything else in its name is left out.
const line = /^- \[([^\]]+)\]\([^)]*?\/(components|blocks|screens)\/([a-z0-9]+(?:-[a-z0-9]+)*)\.md\): (.*)$/;

/** Every piece in the library, read from the long list. */
export async function getPieces(signal) {
  const pieces = [];
  let group = "";
  for (const text of (await getFile("/llms-full.txt", signal)).split("\n")) {
    if (text.startsWith("## ")) group = "";
    else if (text.startsWith("### ")) group = text.slice(4).trim();
    const [, title, section, name, about] = text.match(line) ?? [];
    if (!name) continue;
    const [aboutIt, names = ""] = about.split(" Search words: ");
    const [description, use = ""] = aboutIt.split(" When to use: ");
    pieces.push({ name, title, kind: kinds[section], group, description, use, names, path: `/${section}/${name}` });
  }
  if (pieces.length > 0) return pieces;
  files.delete("/llms-full.txt");
  throw new Problem(`${site}/llms-full.txt is not the list that was expected. A sign-in page of the network may be in between.`);
}
