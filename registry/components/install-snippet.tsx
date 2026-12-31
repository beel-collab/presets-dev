"use client";

import { type ComponentProps, useSyncExternalStore } from "react";
import { CopyButton } from "@/components/presets/copy-button";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { cn } from "@/lib/utils";

const managers = {
  npm: { packages: "npm install", dev: "npm install -D", run: "npx", script: "npm run" },
  pnpm: { packages: "pnpm add", dev: "pnpm add -D", run: "pnpm dlx", script: "pnpm" },
  yarn: { packages: "yarn add", dev: "yarn add -D", run: "yarn dlx", script: "yarn" },
  bun: { packages: "bun add", dev: "bun add -d", run: "bunx", script: "bun run" },
};
export type PackageManager = keyof typeof managers;
const names = Object.keys(managers) as PackageManager[];

const key = "package-manager";
const listeners = new Set<() => void>();
// Used where the browser does not let the page save anything.
let unsaved: PackageManager | undefined;

function subscribe(update: () => void) {
  listeners.add(update);
  addEventListener("storage", update);
  return () => {
    listeners.delete(update);
    removeEventListener("storage", update);
  };
}

function read(): PackageManager {
  try {
    const saved = localStorage.getItem(key) as PackageManager;
    if (!unsaved && names.includes(saved)) return saved;
  } catch {}
  return unsaved ?? "npm";
}

function save(next: PackageManager) {
  try {
    localStorage.setItem(key, next);
    unsaved = undefined;
  } catch {
    unsaved = next;
  }
  for (const update of listeners) update();
}

type Command =
  | {
      /** The packages to install, with a space between them. */
      packages: string;
      /** They are only needed while building the app. */
      dev?: boolean;
      run?: never;
      script?: never;
    }
  | {
      /** A tool to use once without installing it, such as "shadcn init". */
      run: string;
      packages?: never;
      dev?: never;
      script?: never;
    }
  | {
      /** A script of the project, such as "dev". */
      script: string;
      packages?: never;
      dev?: never;
      run?: never;
    };

export type InstallSnippetProps = Omit<ComponentProps<"div">, "children"> &
  Command & {
    /** Shows the choice of the package manager. Turn it off when a snippet above has it already. */
    tabs?: boolean;
  };

/** One command for four package managers. All snippets on the page show the same one. */
export function InstallSnippet({ packages, dev, run, script, tabs = true, className, ...props }: InstallSnippetProps) {
  const manager = useSyncExternalStore(subscribe, read, () => "npm" as PackageManager);
  const start = managers[manager][run ? "run" : script ? "script" : dev ? "dev" : "packages"];
  const rest = run ?? script ?? packages;

  const copy = <CopyButton value={`${start} ${rest}`} aria-label="Copy the command" className="size-8" />;

  return (
    <div data-slot="install-snippet" dir="ltr" className={cn("w-full min-w-0 overflow-clip rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-left", className)} {...props}>
      {tabs && (
        <div className="flex h-10 items-center justify-between gap-2 border-b bg-muted ps-1.5 pe-2.5">
          <SegmentedControl
            aria-label="Package manager"
            options={names.map((name) => ({ value: name, label: name }))}
            value={manager}
            onValueChange={save}
            className="h-8 bg-transparent p-0 text-xs [&_[data-slot=segmented-control-thumb]]:inset-0"
          />
          {copy}
        </div>
      )}
      <div className="flex items-start gap-2">
        <pre
          role="group"
          aria-label="Command"
          translate="no"
          className="min-w-0 flex-1 px-4 py-3.5 font-mono text-xs leading-6 wrap-anywhere whitespace-pre-wrap"
        >
          <code>
            <span className="text-purple-ink">{start}</span> {rest}
          </code>
        </pre>
        {!tabs && <div className="p-2.5 ps-0">{copy}</div>}
      </div>
    </div>
  );
}
