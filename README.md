# presets.dev

React components, blocks and full screens that your AI agent can pick, install and finish. You get the source code, so every piece is yours to change.

**[See all pieces live](https://presets.dev/components)** · [Get started](https://presets.dev/docs/installation) · [Use it with AI agents](https://presets.dev/docs/ai-agents) · [Themes](https://presets.dev/themes)

<table>
<tr>
<td width="50%"><a href="https://presets.dev/components/cover-flow"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/pictures/cover-flow-dark.webp"><img src=".github/pictures/cover-flow-light.webp" alt="Cover flow" width="100%"></picture></a></td>
<td width="50%"><a href="https://presets.dev/blocks/seat-map"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/pictures/seat-map-dark.webp"><img src=".github/pictures/seat-map-light.webp" alt="Seat map" width="100%"></picture></a></td>
</tr>
<tr>
<td width="50%"><a href="https://presets.dev/components/bar-chart-race"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/pictures/bar-chart-race-dark.webp"><img src=".github/pictures/bar-chart-race-light.webp" alt="Bar chart race" width="100%"></picture></a></td>
<td width="50%"><a href="https://presets.dev/components/date-range-picker"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/pictures/date-range-picker-dark.webp"><img src=".github/pictures/date-range-picker-light.webp" alt="Date range picker" width="100%"></picture></a></td>
</tr>
</table>

- **227 components:** small parts that do one job, such as a button, a date picker or a chart.
- **127 blocks:** whole sections, such as pricing, a checkout or a chat with an agent.
- **17 screens:** complete pages, such as a dashboard, a kanban board or a help center.

Every piece works with the keyboard and a screen reader, in light and dark, and on a phone. Set one color and one corner size, and all of them follow.

## Install a piece

You need React 19, TypeScript, Tailwind CSS 4 and a project set up with [shadcn](https://ui.shadcn.com). Each piece has its own command:

```bash
npx shadcn@latest add https://presets.dev/r/button.json
```

The files go into `components/presets`. To install by name instead, add the registry once:

```bash
npx shadcn@latest registry add '@presets=https://presets.dev/r/{name}.json'
npx shadcn@latest add @presets/pricing @presets/login
```

## Let your agent do it

Add the skill to your project. It teaches your agent how to pick, install and finish the pieces:

```bash
npx skills add https://presets.dev
```

Agents can also read [llms.txt](https://presets.dev/llms.txt), and every page of the website as text: add `.md` to its address. There is an MCP server too, see [mcp](mcp/README.md).

## Run it on your computer

You need Node.js 22.13 or newer.

```bash
git clone https://github.com/beel-collab/presets-dev.git
cd presets-dev
npm install
npm run dev
```

Open http://localhost:3000. It lists all 371 pieces, and each one opens with its examples. The website itself is not in this repository.

The photos in the examples load from presets.dev.

| Command | What it does |
|---|---|
| `npm run dev` | Shows all pieces while you work on them |
| `npm test` | Opens every example and checks how the pieces work |
| `npm run types` | Checks the types |
| `npm run lint` | Checks the code style |
| `npm run registry` | Makes the install files in `public/r` |

## Where things are

```
registry.json            title, description and files of every piece
registry/
  components/<name>.tsx  small parts
  blocks/<name>.tsx      page sections
  screens/<name>.tsx     full pages made of blocks
  examples/<name>/       live examples
  docs/<name>.ts         when to use, props, accessibility, notes for AI
skills/presets-dev/      the skill for AI agents
mcp/                     the MCP server
src/                     the small app that shows the pieces
tests/                   the tests
```

## Help

Fixes are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) says how. For a security problem, read [SECURITY.md](SECURITY.md) first.

## License

The code is [MIT](LICENSE). You can use it in your own work, also in paid products.

The names of people, the prices and the quotes in the examples are made up.
