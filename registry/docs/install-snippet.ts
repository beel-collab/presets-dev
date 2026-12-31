import type { ComponentDocs } from "./types";

export const installSnippet: ComponentDocs = {
  name: "install-snippet",
  whenToUse: ["The command that installs your package, on a home page, in the docs or in a setup guide.", "Several commands on one page that should all fit the package manager people use."],
  whenNotToUse: ["Other code or a file. Use a code block.", "Commands with their output. Use a terminal.", "A value to copy, such as a key. Use a copy button."],
  examples: [
    { title: "A setup guide", description: "Choose another package manager. All three commands follow.", file: "examples/install-snippet/basic.tsx" },
    { title: "Packages for development", file: "examples/install-snippet/dev.tsx" },
  ],
  parts: [
    {
      name: "InstallSnippet",
      description: "Give it one of packages, run or script.",
      props: [
        { name: "packages", type: "string", description: "The packages to install, with a space between them." },
        { name: "dev", type: "boolean", default: "false", description: "With packages: they are only needed while building the app." },
        { name: "run", type: "string", description: 'A tool to use once without installing it, such as "shadcn init".' },
        { name: "script", type: "string", description: 'A script of the project, such as "dev".' },
        { name: "tabs", type: "boolean", default: "true", description: "Shows the choice of the package manager. Turn it off when a snippet above has it already." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the package managers, then to the copy button." },
    { keys: "Arrow keys", action: "Choose another package manager." },
  ],
  accessibility: ["The package managers are radio buttons in a group with a name.", "Copying is announced. When the browser blocks it, the command shows in a small box to copy by hand."],
  aiNotes: [
    'Leave out the start of the command. Write packages="react-dom", not "npm install react-dom".',
    "The choice is saved in localStorage under package-manager and is shared by all snippets. Do not keep it in state yourself.",
    "The server always draws npm. The saved choice appears right after the page loads.",
    "yarn dlx needs Yarn 2 or newer.",
    "Do not use it for commands that are not from a package manager, such as git or curl.",
  ],
  related: ["code-block", "terminal", "copy-button", "segmented-control"],
};
