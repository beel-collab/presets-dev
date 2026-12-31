#!/usr/bin/env node
// An MCP server over stdio: one JSON message per line comes in on stdin, one per line goes out on stdout.
// It serves both forms of the protocol. Up to 2025-11-25 a client starts with "initialize". From 2026-07-28 on there
// is no start: every request names its version in _meta, and "server/discover" says what the server can do.
import { readFileSync } from "node:fs";
import { callTool, tools } from "./tools.js";

const { version } = JSON.parse(readFileSync(new URL("package.json", import.meta.url), "utf8"));
const serverInfo = { name: "presets-dev", title: "presets.dev", version };
const capabilities = { tools: {} };
const instructions =
  "presets.dev is a library of React components, blocks (page sections) and screens (whole pages) for Tailwind CSS 4. Their code is copied into the project. Before you write UI of your own, call search_components. Then read the piece with get_component, and install it with the command from get_install_command.";

/** The newest comes first. A client that asks for another version gets that one. */
const startVersions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const metaVersions = ["2026-07-28"];
const versionKey = "io.modelcontextprotocol/protocolVersion";
const capabilitiesKey = "io.modelcontextprotocol/clientCapabilities";

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const failure = (code, message, data) => Object.assign(new Error(message), { code, data });

async function run(method, params, signal) {
  const meta = isObject(params._meta) ? params._meta : {};
  const named = versionKey in meta;
  if (named) {
    if (typeof meta[versionKey] !== "string") throw failure(-32602, `Invalid _meta: ${versionKey} must be text`);
    if (!metaVersions.includes(meta[versionKey])) {
      throw failure(-32022, `Unsupported protocol version: ${meta[versionKey]}`, { supported: metaVersions, requested: meta[versionKey] });
    }
    if (!isObject(meta[capabilitiesKey])) throw failure(-32602, `Invalid _meta: ${capabilitiesKey} is missing`);
  }

  const answer = (result) => (named ? { ...result, resultType: "complete", _meta: { "io.modelcontextprotocol/serverInfo": serverInfo } } : result);
  // The tools only change with a new version of this package, so clients can keep the list for an hour.
  const lasting = named ? { ttlMs: 3_600_000, cacheScope: "public" } : {};

  if (method === "tools/list") return answer({ tools, ...lasting });
  if (method === "tools/call") {
    if (!tools.some(({ name }) => name === params.name)) throw failure(-32602, `Unknown tool: ${params.name}`);
    if (params.arguments !== undefined && !isObject(params.arguments)) throw failure(-32602, "arguments must be an object");
    return answer(await callTool(params.name, params.arguments ?? {}, signal));
  }
  if (named && method === "server/discover") return answer({ supportedVersions: metaVersions, capabilities, instructions, ...lasting });
  if (!named && method === "ping") return {};
  if (!named && method === "initialize") {
    const protocolVersion = startVersions.includes(params.protocolVersion) ? params.protocolVersion : startVersions[0];
    return { protocolVersion, capabilities, serverInfo, instructions };
  }
  throw failure(-32601, `Method not found: ${method}`);
}

const running = new Map();

/** Returns the answer to one message, or nothing when it needs none. */
async function handle(message) {
  const id = isObject(message) && (typeof message.id === "string" || Number.isInteger(message.id)) ? message.id : undefined;
  const reply = (body) => ({ jsonrpc: "2.0", ...(id !== undefined && { id }), ...body });
  if (!isObject(message) || message.jsonrpc !== "2.0" || (message.id !== undefined && id === undefined)) {
    return reply({ error: { code: -32600, message: "Invalid request" } });
  }
  // Answers to requests we never send.
  if (message.method === undefined && ("result" in message || "error" in message)) return;
  if (typeof message.method !== "string") return reply({ error: { code: -32600, message: "Invalid request" } });

  const params = message.params ?? {};
  if (id === undefined) {
    if (message.method === "notifications/cancelled") running.get(params.requestId)?.abort();
    return;
  }
  if (!isObject(params)) return reply({ error: { code: -32602, message: "params must be an object" } });

  const stop = new AbortController();
  running.set(id, stop);
  try {
    const result = await run(message.method, params, stop.signal);
    if (!stop.signal.aborted) return reply({ result });
  } catch (error) {
    if (stop.signal.aborted) return;
    if (!error.code) console.error(error);
    return reply({ error: { code: error.code ?? -32603, message: error.code ? error.message : "Internal error", data: error.data } });
  } finally {
    running.delete(id);
  }
}

async function read(line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return { jsonrpc: "2.0", error: { code: -32700, message: "This line is not JSON" } };
  }
  // Version 2025-03-26 lets clients send several messages at once.
  if (!Array.isArray(message) || message.length === 0) return handle(message);
  const answers = (await Promise.all(message.map(handle))).filter(Boolean);
  return answers.length > 0 ? answers : undefined;
}

let rest = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  // Not node:readline, because it also breaks lines at U+2028, which JSON allows inside text.
  const lines = (rest + chunk).split("\n");
  rest = lines.pop();
  for (const line of lines) {
    if (line.trim()) read(line).then((answer) => answer && process.stdout.write(`${JSON.stringify(answer)}\n`));
  }
});
// The client is gone when it closes either pipe.
process.stdin.on("close", () => process.exit(0));
process.stdout.on("error", () => process.exit(0));
