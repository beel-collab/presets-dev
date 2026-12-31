import type { ComponentDocs } from "./types";

export const toolServers: ComponentDocs = {
  name: "tool-servers",
  whenToUse: ["The settings page of an AI agent, where people add tool servers (MCP) by their address and choose what the agent may do with each tool."],
  whenNotToUse: [
    "Ready-made apps that people connect for themselves or their team. Use connect apps.",
    "Answering the agent when it asks. Use an approval queue, or approval in a chat.",
    "Keys for programs that use your product. Use API keys.",
    "What a person may do. Use roles.",
  ],
  examples: [
    {
      title: "Tool servers",
      description: "The test database did not answer. Choose “Runs again” above and try again: one of its tools now does more than before, so the agent asks again. A new address works when it has mcp in it.",
      file: "examples/tool-servers/basic.tsx",
    },
  ],
  parts: [
    {
      name: "ToolServers",
      props: [
        { name: "servers", type: "ToolServer[]", description: "Leave it out while you load. Each with id, name, address and tools, an icon if you like, and a problem when it does not work now." },
        { name: "calls", type: "ToolServerCalls", description: "Your server calls: connect, saveModes and remove. Throw an error when one did not work: a choice that was not saved goes back, and the page says so." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when servers is missing." },
        { name: "defaultServer", type: "string", description: "The id of the server that is open from the start, such as one that needs help. Without it, that is the first one." },
      ],
    },
    {
      name: "ServerTool",
      description: "The data of one tool, not a component.",
      props: [
        { name: "name, title, description", type: "string", description: "The name from the server, and what people read." },
        { name: "kind", type: '"read" | "change" | "danger"', description: "Tools that only look stand in a group of their own. Danger is for what cannot be undone, and warns when it is allowed." },
        { name: "mode", type: '"ask" | "allow" | "off"', description: "What people chose." },
        { name: "news", type: '"new" | "changed"', description: "Shows a mark until people choose again." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow", action: "In the list of servers: opens the one before or after." },
    { keys: "Left / Right arrow", action: "On a tool, or on a group: chooses Off, Ask or Allow." },
    { keys: "Tab", action: "Moves from the servers to the open one, and through its tools." },
    { keys: "Enter", action: "In the address: connects." },
  ],
  accessibility: [
    "The servers are tabs, and each one opens its panel.",
    "The three choices are radio buttons with the name of the tool. The small squares differ by shape, and the numbers on top say the same in words.",
    "How connecting ended is read out, with what to do. After it worked, the focus is on the name of the server, unless people went on somewhere else.",
    "On phones the address does not take the focus by itself, because that would open the keyboard.",
  ],
  aiNotes: [
    "Pass all three functions in calls. They talk to your own server, and choices of one server are saved one after the other. The servers in the example are made up.",
    "Check the mode on your server each time the agent wants to use a tool. This page only saves the choice. With ask, stop the agent and show approval or an approval queue.",
    "Your server connects to the address, not the browser. Refuse addresses inside your own network (also after a redirect), or people can use it to look around there.",
    "Do not trust what a server says about its own tools. It can call a dangerous one read only. Choose kind yourself, and use change when you do not know.",
    "Keep the description people agreed to. When the server sends another one, use mergeTools on your server too, so the agent asks again.",
    "connect throws a ConnectError with { step, title, help }. Step 0 is no answer, 1 is signing in, 2 is reading the tools. Set signIn when signing in is the way out.",
    "signIn is true when people pressed Sign in. Send them through OAuth with your own route, as in the notes of connect apps, and keep the tokens on your server.",
  ],
  related: ["connect-apps", "approval-queue", "approval", "api-keys", "agent-schedules"],
};
