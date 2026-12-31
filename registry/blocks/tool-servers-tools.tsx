"use client";

import { type ReactNode, useId, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { SearchField } from "@/components/presets/search-field";
import { SegmentedControl } from "@/components/presets/segmented-control";
import type { ServerTool, ToolMode } from "@/components/presets/tool-servers-types";
import { cn } from "@/lib/utils";

const modes = [
  { value: "off", label: "Off" },
  { value: "ask", label: "Ask" },
  { value: "allow", label: "Allow" },
] as const;

const many = 12;
const groups = [
  { title: "Only reads", kinds: ["read"] },
  { title: "Changes things", kinds: ["change", "danger"] },
];

export interface ToolListProps {
  tools: ServerTool[];
  onChange: (names: string[], mode: ToolMode) => void;
}

/** Every tool of a server with its three choices, and one more for each group. */
export function ToolList({ tools, onChange }: ToolListProps) {
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  const found = tools.filter(({ name, title, description }) => `${name} ${title} ${description}`.toLowerCase().includes(words));

  return (
    <div className="flex flex-col gap-6">
      {tools.length > many && <SearchField aria-label="Search tools" placeholder={`Search ${tools.length} tools`} value={search} onValueChange={setSearch} />}
      {found.length === 0 && (
        <p role="status" className="text-muted-foreground">
          {words ? `No tool for “${search.trim()}”.` : "This server has no tools yet."}
        </p>
      )}
      {groups.map(({ title, kinds }) => {
        const list = found.filter(({ kind }) => kinds.includes(kind));
        if (list.length === 0) return null;
        return (
          <ToolGroup key={title} title={title} tools={list} onChange={onChange}>
            {list.map((tool) => (
              <ToolRow key={tool.name} tool={tool} onChange={(mode) => onChange([tool.name], mode)} />
            ))}
          </ToolGroup>
        );
      })}
    </div>
  );
}

function ToolGroup({ title, tools, onChange, children }: { title: string; tools: ServerTool[]; onChange: ToolListProps["onChange"]; children: ReactNode }) {
  const id = useId();
  // With different choices inside, none of the three is chosen for the group.
  const same = tools.every(({ mode }) => mode === tools[0].mode) ? tools[0].mode : null;
  return (
    <section aria-labelledby={id}>
      <div className="-mx-2 flex min-h-12 items-center gap-4 rounded-lg bg-muted p-2 pl-3 @2xl:-mx-3 @2xl:pr-3 @max-sm:flex-wrap @max-sm:gap-y-2.5 @max-sm:pl-2">
        <h4 id={id} className="mr-auto text-base font-semibold @max-sm:pl-1">
          {title}
        </h4>
        {tools.length > 1 && (
          <>
            <span className="text-xs text-muted-foreground @max-sm:pr-1">{same ? `All ${tools.length}` : "Mixed"}</span>
            <SegmentedControl
              aria-label={`All ${tools.length} tools under ${title}`}
              options={modes}
              value={same as ToolMode}
              onValueChange={(mode) =>
                onChange(
                  tools.map(({ name }) => name),
                  mode,
                )
              }
              className="w-49 shrink-0 @max-sm:w-full pointer-coarse:h-10"
            />
          </>
        )}
      </div>
      <ul className="divide-y">{children}</ul>
    </section>
  );
}

function ToolRow({ tool, onChange }: { tool: ServerTool; onChange: (mode: ToolMode) => void }) {
  const { name, title, description, kind, mode, news } = tool;
  const id = useId();
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2.5 py-3.5">
      <div className="min-w-0 flex-1 basis-52">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h5 id={id} className={cn("text-sm font-medium wrap-anywhere transition-colors motion-reduce:transition-none", mode === "off" && "text-muted-foreground")} title={name}>
            {title}
          </h5>
          {news && <Badge variant={news === "new" ? "blue" : "yellow"}>{news === "new" ? "New" : "Changed"}</Badge>}
        </div>
        <p id={`${id}-more`} className="mt-0.5 text-pretty text-muted-foreground wrap-anywhere">
          {description}
          {news === "changed" && <span className="text-foreground"> The server wrote this new, so the agent asks until you choose again.</span>}
        </p>
        {kind === "danger" && mode === "allow" && (
          <p className="mt-1 font-medium text-orange-ink transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">Cannot be undone, and nobody is asked first.</p>
        )}
      </div>
      <SegmentedControl aria-labelledby={id} aria-describedby={`${id}-more`} options={modes} value={mode} onValueChange={onChange} className="w-49 pointer-coarse:h-10 @max-md:w-full" />
    </li>
  );
}
