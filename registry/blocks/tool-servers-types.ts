import type { ReactNode } from "react";

/** Whether the agent may use a tool: after asking a person, by itself, or never. */
export type ToolMode = "ask" | "allow" | "off";

export interface ServerTool {
  /** The name the server gives it, such as "refund_order". */
  name: string;
  title: string;
  description: string;
  /** Decide this yourself for servers you do not know. When in doubt, it is a change. */
  kind: "read" | "change" | "danger";
  mode: ToolMode;
  /** The server added or rewrote it since people last chose. Until they choose again, the agent asks. */
  news?: "new" | "changed";
}

/** Connecting has three steps. A problem says at which one it stopped. */
export const steps = ["It answers", "Signed in", "Tools are read"];

export interface ServerProblem {
  step: 0 | 1 | 2;
  /** What happened, in one short sentence. */
  title: string;
  /** What people can do about it. */
  help: string;
  /** Signing in there is the way out, so the button says so. */
  signIn?: boolean;
}

export interface ToolServer {
  id: string;
  name: string;
  /** The logo of the server. */
  icon?: ReactNode;
  address: string;
  tools: ServerTool[];
  problem?: ServerProblem;
}

export class ConnectError extends Error {
  constructor(public problem: ServerProblem) {
    super(problem.title);
  }
}

export interface ConnectRequest {
  address: string;
  /** People pressed Sign in. Send them to the server, and go on when they are back. */
  signIn: boolean;
  signal: AbortSignal;
  /** Tell the page when the next step begins. */
  onStep: (step: 1 | 2) => void;
}

/** Your own server calls. Your server talks to the tool servers, never this page. Throw an error when something did not work. */
export interface ToolServerCalls {
  /** Connects, and gives back the name of the server and its tools. Throw a ConnectError to say what went wrong. */
  connect: (request: ConnectRequest) => Promise<{ id: string; name: string; tools: ServerTool[] }>;
  /** Saves how the agent may use one or more tools of a server. */
  saveModes: (id: string, names: string[], mode: ToolMode) => Promise<unknown>;
  /** Forgets the server, and takes back its sign-in. */
  remove: (id: string) => Promise<unknown>;
}

/** Keeps what people chose. New tools, and tools that say something else now, start with asking. */
export function mergeTools(before: ServerTool[], after: ServerTool[]): ServerTool[] {
  return after.map((tool) => {
    const old = before.find(({ name }) => name === tool.name);
    if (!old) return { ...tool, mode: "ask", news: "new" };
    if (old.description === tool.description && old.kind === tool.kind) return { ...tool, mode: old.mode, news: old.news };
    return { ...tool, mode: old.mode === "off" ? "off" : "ask", news: "changed" };
  });
}
