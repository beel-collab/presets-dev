# presets.dev MCP server

Lets an AI agent find, read and install the components, blocks and screens of [presets.dev](https://presets.dev) while it works in your project. It works with Claude Code, Cursor, VS Code, Codex and every other program that speaks MCP over stdio.

**It is not published on npm yet.** The `npx` commands below do not work until it is. To try it from a copy of this repository, see [Try it now](#try-it-now).

## Tools

| Tool | What the agent gets |
|---|---|
| `search_components` | The pieces that fit a question in plain words, such as “something to pick a date and time” |
| `list_components` | All names by group, or one kind or group with a line about each |
| `get_component` | When to use a piece and when not to, props, keyboard and notes for agents. Examples or source code only when asked |
| `get_install_command` | The one command that adds the pieces, and the files it writes |
| `get_skill` | The guide for agents, from setting up a project to checking the result |

The server only reads public files of the website. It writes no files, runs no commands and sends nothing about your project. The agent runs the install command itself, like any other command.

## Try it now

You need Node.js 20 or newer. There is nothing to install. Use the full path to `mcp/index.js` in your copy of this repository:

```bash
claude mcp add presets -- node /path/to/presets/mcp/index.js
```

In another program, use `node` as the command and the path as its only argument.

## Set it up, once it is published

Claude Code:

```bash
claude mcp add presets -- npx -y presets-dev-mcp
```

Codex:

```bash
codex mcp add presets -- npx -y presets-dev-mcp
```

Cursor, in `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "presets": { "command": "npx", "args": ["-y", "presets-dev-mcp"] }
  }
}
```

VS Code, in `.vscode/mcp.json`:

```json
{
  "servers": {
    "presets": { "command": "npx", "args": ["-y", "presets-dev-mcp"] }
  }
}
```

## The MCP server of shadcn

The `shadcn` package has an MCP server of its own, and it can search presets.dev without this one. Add our registry to your project, then connect your agent:

```bash
npx shadcn@latest registry add '@presets=https://presets.dev/r/{name}.json'
npx shadcn@latest mcp init --client claude
```

It also takes `cursor`, `vscode`, `codex` and `opencode`. It needs a `components.json` file, and it finds pieces by their name and description. This server also searches when to use a piece, understands other words for the same thing, and hands over our notes for agents.

## Work on it

| File | What is in it |
|---|---|
| `index.js` | The protocol: messages in, messages out |
| `tools.js` | The tools and what they say |
| `search.js` | How a question finds a piece, and other words for things |
| `library.js` | Reads the website, and keeps each file for ten minutes |

There are no dependencies. Set `PRESETS_URL` to read from another address, such as a build on your computer. The text page of each piece is only there after `npm run build`, not in `npm run dev`:

```bash
PRESETS_URL=http://localhost:8787 node mcp/index.js
```

It speaks the versions 2024-11-05 to 2025-11-25 of the protocol, which start with `initialize`, and 2026-07-28, where every request names its version.

## Publish it

1. Check that the name `presets-dev-mcp` is free on npm, or pick another one in `package.json`, in this file and in `src/lib/mcp.ts`.
2. Take `"private": true` out of `package.json`, and run `npm publish` in this folder.
3. Set `published` to `true` in `src/lib/mcp.ts`, so the website stops saying that it is coming soon.
4. Take the note at the top of this file out.

## License

MIT
