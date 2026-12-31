import { ConnectError, type ServerProblem, type ServerTool, type ToolServer, type ToolServerCalls } from "@/components/presets/tool-servers-types";
import { AppLogo } from "@/registry/examples/logos/app-logo";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const wait = (time: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

export type Database = "on" | "off";

// Stands in for your server. An address works when it has mcp in it.
export const makeCalls = (database: Database): ToolServerCalls => ({
  async connect({ address, signIn, signal, onStep }) {
    const known = sampleServers.find((one) => one.address === address);
    await wait(900, signal);
    if (!known && !/mcp/i.test(address)) {
      throw new ConnectError({ step: 0, title: "A website answers here, but no tools", help: "The address of a tool server often ends with /mcp. Look for it in its help pages." });
    }
    if (known?.id === "database" && database === "off") throw new ConnectError(noAnswer);
    onStep(1);
    await wait(signIn ? 1600 : 700, signal);
    if (!signIn && (known?.problem?.signIn || /team/i.test(address))) throw new ConnectError(signInFirst);
    onStep(2);
    await wait(800, signal);
    if (known) return { ...known, tools: known.id === "database" ? databaseTools : known.tools };
    return { id: address, name: hostName(address), tools: newTools };
  },
  saveModes: () => wait(400),
  remove: () => wait(700),
});

/** "Pagebird" for https://team.pagebird.example/mcp. A real server tells its own name. */
function hostName(address: string) {
  const name = new URL(address).hostname.split(".").at(-2) ?? "New server";
  return name[0].toUpperCase() + name.slice(1);
}

const noAnswer: ServerProblem = { step: 0, title: "It did not answer for 30 seconds", help: "It may be switched off, or its address is new. Ask the person who runs it, or try again." };
const signInFirst: ServerProblem = { step: 1, title: "It wants to know who you are", help: "Sign in there once. The agent then sees only what you may see.", signIn: true };

// Sample content from here on. GitHub and Sentry are real servers, but not all of their tools are here.
const databaseTools: ServerTool[] = [
  { name: "list_tables", title: "List the tables", description: "Shows every table with its columns.", kind: "read", mode: "allow" },
  { name: "read_rows", title: "Read rows", description: "Looks up rows, 1,000 at most.", kind: "read", mode: "allow" },
  { name: "change_rows", title: "Change rows", description: "Changes or deletes rows at once.", kind: "danger", mode: "allow" },
  { name: "copy_table", title: "Copy a table", description: "Makes a copy of a table with all its rows.", kind: "change", mode: "ask" },
];

const newTools: ServerTool[] = [
  { name: "search", title: "Search", description: "Finds pages and files by words.", kind: "read", mode: "ask" },
  { name: "read_page", title: "Read a page", description: "Opens one page with all its text.", kind: "read", mode: "ask" },
  { name: "write_page", title: "Write a page", description: "Makes a new page, or changes one.", kind: "change", mode: "ask" },
];

export const sampleServers: ToolServer[] = [
  {
    id: "github",
    name: "GitHub",
    icon: <AppLogo app="github" />,
    address: "https://api.githubcopilot.com/mcp",
    tools: [
      { name: "search_code", title: "Search code", description: "Finds code in all repositories you can open.", kind: "read", mode: "allow" },
      { name: "get_file_contents", title: "Read a file", description: "Opens one file or folder.", kind: "read", mode: "allow" },
      { name: "list_pull_requests", title: "List pull requests", description: "Shows the pull requests of a repository.", kind: "read", mode: "allow" },
      { name: "create_pull_request", title: "Open a pull request", description: "Asks the team to read and merge a change.", kind: "change", mode: "ask" },
      { name: "add_issue_comment", title: "Write a comment", description: "Answers an issue or a pull request in your name.", kind: "change", mode: "ask" },
      { name: "merge_pull_request", title: "Merge a pull request", description: "Puts a change into the main branch.", kind: "danger", mode: "ask" },
      { name: "delete_file", title: "Delete a file", description: "Deletes one file from a branch.", kind: "danger", mode: "off" },
    ],
  },
  {
    id: "sentry",
    name: "Sentry",
    icon: <AppLogo app="sentry" />,
    address: "https://mcp.sentry.dev/mcp",
    tools: [
      { name: "search_issues", title: "Search errors", description: "Finds errors by words, project or day.", kind: "read", mode: "allow" },
      { name: "get_issue_details", title: "Read an error", description: "Shows where it happened and who saw it.", kind: "read", mode: "allow" },
    ],
  },
  {
    id: "support",
    name: "Support inbox",
    icon: <PresetsLogo />,
    address: "https://support.presets.example/mcp",
    problem: { step: 1, title: "Your sign-in ended on December 22", help: "Sign in there again. Your choices below are kept.", signIn: true },
    tools: [
      { name: "find_question", title: "Find a question", description: "Looks up what customers asked, and the answers.", kind: "read", mode: "allow" },
      { name: "send_reply", title: "Send a reply", description: "Writes to a customer in the name of the team.", kind: "change", mode: "ask" },
    ],
  },
  {
    id: "database",
    name: "Test database",
    icon: <PresetsLogo />,
    address: "https://db.presets.example:8443/mcp",
    problem: noAnswer,
    tools: [
      { ...databaseTools[0] },
      { ...databaseTools[1] },
      { ...databaseTools[2], kind: "change", description: "Writes a change to rows, for you to run." },
    ],
  },
];
