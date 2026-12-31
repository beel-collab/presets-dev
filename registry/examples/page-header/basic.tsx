"use client";

import { type FormEvent, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { AvatarGroup } from "@/components/presets/avatar-group";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Checkbox } from "@/components/presets/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLink, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Input } from "@/components/presets/input";
import { PageHeader } from "@/components/presets/page-header";
import { toast } from "@/components/presets/toast";
import { files, parts, people, tasks as firstTasks, updates } from "./sample";

const rows = "divide-y text-sm";
const row = "flex items-baseline justify-between gap-4 py-4";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const copyLink = () =>
  navigator.clipboard.writeText(location.href).then(
    () => toast("Link copied"),
    () => toast("The link could not be copied", { type: "error" }),
  );

export default function PageHeaderBasic() {
  const [tab, setTab] = useState("tasks");
  const [tasks, setTasks] = useState(firstTasks);
  const [done, setDone] = useState(["Choose ten teams for the beta"]);
  const [adding, setAdding] = useState(false);
  const addButton = useRef<HTMLButtonElement>(null);

  function close() {
    setAdding(false);
    addButton.current?.focus();
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get("task")).trim();
    if (!text) return;
    if (tasks.some((task) => task.text === text)) return void toast("This task is already on the list");
    setTasks([{ text, person: "Lena Hoff", due: "", part: parts[0] }, ...tasks]);
    close();
  }

  return (
    <main className="w-full">
      <PageHeader
        title="Agents 2.0"
        parent={{ label: "Projects", href: "#projects" }}
        status={<Badge variant="green">On track</Badge>}
        description="Agents work on longer tasks, ask before they deploy, and show what each run costs."
        meta={
          <>
            <span className="max-sm:w-full">
              <AvatarGroup label="People on this project" people={people} />
            </span>
            <span className="flex items-center gap-1.5">
              <Icon d="M7 8.5v7M7 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm0 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm10-12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm0 0c0 4.5-10 2-10 7" />
              presets/agents
            </span>
            <span className="flex items-center gap-1.5">
              <Icon d="M8 3v3m8-3v3M4 10h16M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
              Goes live August 12
            </span>
          </>
        }
        actions={
          <>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button size="icon" variant="ghost" className="size-8" aria-label="More" />}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M5 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm7 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm7 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />
                </svg>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={copyLink}>Copy the link</DropdownMenuItem>
                <DropdownMenuLink href="#repository">Open the repository</DropdownMenuLink>
                <DropdownMenuLink href="#settings">Project settings</DropdownMenuLink>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              ref={addButton}
              size="sm"
              onClick={() => {
                setTab("tasks");
                setAdding(true);
              }}
            >
              <Icon d="M12 5v14M5 12h14" />
              Add task
            </Button>
          </>
        }
        value={tab}
        onValueChange={setTab}
        tabs={[
          {
            value: "tasks",
            label: "Tasks",
            count: tasks.length - done.length,
            content: (
              <>
                {adding && (
                  <form onSubmit={add} onKeyDown={(event) => event.key === "Escape" && close()} className="mb-6 flex gap-2">
                    <Input name="task" aria-label="New task" placeholder="What needs to be done?" autoComplete="off" autoFocus />
                    <Button type="submit">Add</Button>
                    <Button type="button" variant="ghost" onClick={close}>
                      Cancel
                    </Button>
                  </form>
                )}
                {parts.map((part) => (
                  <section key={part} className="not-first:mt-8">
                    <h2 className="text-sm font-semibold">{part}</h2>
                    <ul className={`mt-1 ${rows}`}>
                      {tasks.filter((task) => task.part === part).map(({ text, person, due }) => (
                        <li key={text}>
                          <label className="flex cursor-pointer items-center gap-3 py-3">
                            <Checkbox
                              checked={done.includes(text)}
                              onCheckedChange={(checked) => setDone(checked ? [...done, text] : done.filter((one) => one !== text))}
                            />
                            <span className={`min-w-0 flex-1 ${done.includes(text) ? "text-muted-foreground line-through" : ""}`}>{text}</span>
                            <span className="shrink-0 text-muted-foreground tabular-nums">{due}</span>
                            <Avatar name={person} size="sm" className="max-sm:hidden" />
                          </label>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </>
            ),
          },
          {
            value: "files",
            label: "Files",
            count: files.length,
            content: (
              <ul className={`-mt-4 ${rows}`}>
                {files.map(([name, size]) => (
                  <li key={name} className={row}>
                    <span className="font-medium">{name}</span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">{size}</span>
                  </li>
                ))}
              </ul>
            ),
          },
          {
            value: "updates",
            label: "Updates",
            count: updates.length,
            content: (
              <ul className={`-mt-4 ${rows}`}>
                {updates.map(([person, text, when]) => (
                  <li key={text} className={row}>
                    <Avatar name={person} className="self-center" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{person}</span>
                      <span className="mt-0.5 block text-pretty text-muted-foreground">{text}</span>
                    </span>
                    <span className="shrink-0 text-muted-foreground">{when}</span>
                  </li>
                ))}
              </ul>
            ),
          },
        ]}
      />
    </main>
  );
}
