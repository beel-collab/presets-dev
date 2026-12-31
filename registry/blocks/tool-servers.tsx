"use client";

import { Tabs } from "@base-ui/react/tabs";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { ConfirmButton } from "@/components/presets/confirm-button";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { AddServer } from "@/components/presets/tool-servers-add";
import { ConnectionSteps } from "@/components/presets/tool-servers-steps";
import { ToolList } from "@/components/presets/tool-servers-tools";
import { ConnectError, mergeTools, type ServerProblem, type ServerTool, type ToolMode, type ToolServer, type ToolServerCalls } from "@/components/presets/tool-servers-types";
import { cn } from "@/lib/utils";

export interface ToolServersProps {
  /** The servers with their tools, and a problem when one does not work. Leave it out while you load. */
  servers?: ToolServer[];
  calls: ToolServerCalls;
  /** Shows gray shapes, also when servers is missing. */
  loading?: boolean;
  /** The id of the server that is open from the start. Without it, that is the first one. */
  defaultServer?: string;
  className?: string;
}

const none: ToolServer[] = [];
const adding = "new";
const unknown: ServerProblem = { step: 0, title: "We could not reach it", help: "Try again in a moment." };

/** The servers whose tools an agent may use, where the connection broke, and what it may do without asking. */
export function ToolServers({ servers: given, calls: call, loading, defaultServer, className }: ToolServersProps) {
  const first = given ?? none;
  const [loaded, setLoaded] = useState(first);
  const [servers, setServers] = useState(first);
  const [chosen, setChosen] = useState(defaultServer ?? first[0]?.id);
  // The same servers in a new list do not undo what people chose since.
  if (loaded !== first) {
    setLoaded(first);
    if (JSON.stringify(loaded) !== JSON.stringify(first)) setServers(first);
  }
  const [isAdding, setIsAdding] = useState(false);
  /** The step each server that connects now is at, by its id. */
  const [connecting, setConnecting] = useState<Record<string, number>>({});
  const [newProblem, setNewProblem] = useState<ServerProblem>();
  const [newAddress, setNewAddress] = useState("");
  const [notSaved, setNotSaved] = useState<string>();
  const [news, setNews] = useState("");

  const root = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const running = useRef(new Map<string, AbortController>());
  /** The last save of each server. The next one waits for it, so an older choice never wins. */
  const saves = useRef(new Map<string, Promise<unknown>>());
  /** What your server knows about each tool that is being saved. */
  const known = useRef(new Map<string, Pick<ServerTool, "mode" | "news"> & { waiting: number }>());
  useEffect(() => {
    const all = running.current;
    return () => all.forEach((stopper) => stopper.abort());
  }, []);

  const open = isAdding ? adding : (servers.find(({ id }) => id === chosen) ?? servers[0])?.id;
  const working = servers.filter(({ problem }) => !problem).flatMap(({ tools }) => tools);
  const count = (mode: ToolMode) => working.filter((tool) => tool.mode === mode).length;

  const change = (id: string, next: Partial<ToolServer>) => setServers((all) => all.map((one) => (one.id === id ? { ...one, ...next } : one)));
  const setStep = (id: string, step?: number) =>
    setConnecting((all) => {
      const next = { ...all };
      if (step === undefined) delete next[id];
      else next[id] = step;
      return next;
    });
  const focusPanel = () => root.current?.querySelector<HTMLElement>("[data-panel-title]")?.focus({ preventScroll: true });

  /** Goes through the three steps, for a new server and for one that broke. */
  async function connect(key: string, address: string, signIn = false) {
    const stopper = new AbortController();
    running.current.get(key)?.abort();
    running.current.set(key, stopper);
    setNews("");
    setStep(key, 0);
    if (key === adding) {
      setNewProblem(undefined);
      setNewAddress(address);
    }
    try {
      const found = await call.connect({ address, signIn, signal: stopper.signal, onStep: (step) => !stopper.signal.aborted && setStep(key, step) });
      if (stopper.signal.aborted) return;
      // People may look at something else by now. Then the focus stays where it is.
      const isHere = root.current?.querySelector("[data-panel]")?.contains(document.activeElement) || document.activeElement === document.body;
      const last = servers.find(({ id }) => id === key);
      flushSync(() => {
        setStep(key);
        if (last) {
          const tools = mergeTools(last.tools, found.tools);
          setServers((all) => all.map((one) => (one.id === key ? { ...one, tools: mergeTools(one.tools, found.tools), problem: undefined } : one)));
          const fresh = tools.filter(({ news }) => news).length;
          setNews(`${last.name} works again.${fresh ? ` ${fresh} ${fresh === 1 ? "tool is" : "tools are"} new or changed.` : ""}`);
        } else {
          // Nothing is allowed before a person said so, whatever the server says.
          setServers((all) => [...all.filter(({ id }) => id !== found.id), { id: found.id, name: found.name, address, tools: found.tools.map((tool) => ({ ...tool, mode: "ask" })) }]);
          setChosen(found.id);
          setIsAdding(false);
          setNews(`${found.name} is connected. The agent asks before it uses any of its ${found.tools.length} tools.`);
        }
      });
      if (isHere) focusPanel();
    } catch (error) {
      if (stopper.signal.aborted) return;
      const problem = error instanceof ConnectError ? error.problem : unknown;
      setStep(key);
      if (key === adding) setNewProblem(problem);
      else change(key, { problem });
      setNews(`${problem.title}. ${problem.help}`);
    }
  }

  function stop(key: string) {
    running.current.get(key)?.abort();
    setStep(key);
  }

  function startAdding() {
    flushSync(() => setIsAdding(true));
    // On phones the field would open the keyboard.
    if (matchMedia("(pointer: coarse)").matches) focusPanel();
    else input.current?.focus();
  }

  function stopAdding() {
    stop(adding);
    flushSync(() => {
      setIsAdding(false);
      setNewProblem(undefined);
    });
    addButton.current?.focus();
  }

  async function setMode({ id, tools }: ToolServer, names: string[], mode: ToolMode) {
    const setTools = (next: (tool: ServerTool) => ServerTool) => setServers((all) => all.map((one) => (one.id === id ? { ...one, tools: one.tools.map((tool) => (names.includes(tool.name) ? next(tool) : tool)) } : one)));
    const keyOf = (name: string) => `${id} ${name}`;
    for (const { name, mode, news } of tools) {
      if (!names.includes(name)) continue;
      const old = known.current.get(keyOf(name));
      known.current.set(keyOf(name), old ? { ...old, waiting: old.waiting + 1 } : { mode, news, waiting: 1 });
    }
    setNotSaved(undefined);
    setTools((tool) => ({ ...tool, mode, news: undefined }));

    const save = (saves.current.get(id) ?? Promise.resolve()).then(() => call.saveModes(id, names, mode));
    saves.current.set(id, save.catch(() => {}));
    const saved = await save.then(
      () => true,
      () => false,
    );
    /** Tools that people did not choose again in the meantime. They now show what your server knows. */
    const settled = new Map<string, Pick<ServerTool, "mode" | "news">>();
    for (const name of names) {
      const old = known.current.get(keyOf(name));
      if (!old) continue;
      const now = { ...old, ...(saved && { mode, news: undefined }), waiting: old.waiting - 1 };
      if (now.waiting) known.current.set(keyOf(name), now);
      else {
        known.current.delete(keyOf(name));
        settled.set(name, { mode: now.mode, news: now.news });
      }
    }
    setTools((tool) => ({ ...tool, ...settled.get(tool.name) }));
    if (!saved && settled.size) setNotSaved(id);
  }

  if (loading || !given) return <Loading className={className} />;

  return (
    <Card ref={root} data-slot="tool-servers" className={cn("@container w-full max-w-5xl gap-0 p-0 text-sm", className)}>
      <header className="flex flex-wrap items-start gap-x-6 gap-y-4 p-4 @2xl:p-5">
        <div className="mr-auto min-w-0 flex-1 basis-36">
          <h2 className="text-lg leading-6 font-semibold">Tool servers</h2>
          <p className="mt-0.5 text-pretty text-muted-foreground">What your agent can do outside of this app.</p>
        </div>
        {working.length > 0 && (
          <ul aria-label="Tools the agent can reach now" className="flex flex-wrap items-center gap-x-5 gap-y-1.5 tabular-nums @max-2xl:order-last @max-2xl:w-full @2xl:h-9">
            {(["allow", "ask", "off"] as const).map((mode) => (
              <li key={mode} className="text-muted-foreground">
                <strong className="font-semibold text-foreground">{count(mode)}</strong> {{ allow: "by itself", ask: "after asking", off: "off" }[mode]}
              </li>
            ))}
          </ul>
        )}
        {(servers.length > 0 || isAdding) && (
          <Button
            ref={addButton}
            variant="secondary"
            disabled={isAdding}
            focusableWhenDisabled
            onClick={startAdding}
          >
            Add server
          </Button>
        )}
      </header>
      <p role="status" className="sr-only">
        {news}
      </p>

      {servers.length === 0 && !isAdding ? (
        <EmptyState
          className="border-t"
          title="No tool servers yet"
          description="Add one, and your agent can read code, open pull requests or look up errors. You choose what it may do."
          action={<Button onClick={startAdding}>Add server</Button>}
        />
      ) : (
        <Tabs.Root
          value={open}
          orientation="vertical"
          onValueChange={(id: string) => {
            setNews("");
            if (id === adding) return;
            if (isAdding) stop(adding);
            setIsAdding(false);
            setNewProblem(undefined);
            setChosen(id);
          }}
          className="grid grid-cols-[minmax(0,1fr)] border-t @3xl:grid-cols-[17rem_minmax(0,1fr)]"
        >
          <Tabs.List
            aria-label="Servers"
            activateOnFocus
            className="relative grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-1.5 p-2 @max-3xl:border-b @2xl:p-3 @3xl:flex @3xl:flex-col @3xl:border-r"
          >
            {servers.map((server) => (
              <ServerTab key={server.id} value={server.id} name={server.name} icon={server.icon}>
                <ServerState server={server} connecting={server.id in connecting} />
              </ServerTab>
            ))}
            {isAdding && (
              <ServerTab value={adding} name="New server">
                <span className="text-xs text-muted-foreground">{adding in connecting ? "Connecting" : "Not connected yet"}</span>
              </ServerTab>
            )}
          </Tabs.List>

          {servers.map((server) => (
            <Panel key={server.id} value={server.id}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4">
                  <PanelTitle>{server.name}</PanelTitle>
                  <p className="col-span-2 row-start-2 font-mono text-xs text-muted-foreground wrap-anywhere">{server.address.replace(/^https:\/\//, "")}</p>
                <ConfirmButton
                  action="Remove"
                  aria-label={`Remove ${server.name}`}
                  problem="Not removed"
                  onConfirm={async () => {
                    await call.remove(server.id);
                    stop(server.id);
                    flushSync(() => {
                      setServers((all) => all.filter(({ id }) => id !== server.id));
                      setNews(`${server.name} is removed.`);
                    });
                    (root.current?.querySelector<HTMLElement>("[data-panel-title]") ?? root.current?.querySelector("button"))?.focus({ preventScroll: true });
                  }}
                />
              </div>
              {(server.problem || server.id in connecting) && (
                <Connection
                  step={connecting[server.id]}
                  problem={server.problem}
                  onTry={() => connect(server.id, server.address, server.problem?.signIn)}
                  onStop={() => stop(server.id)}
                />
              )}
              {notSaved === server.id && (
                <p role="alert" className="mt-5 text-destructive">
                  Your last choice was not saved. Try again.
                </p>
              )}
              <div className="mt-6">
                <ToolList tools={server.tools} onChange={(names, mode) => setMode(server, names, mode)} />
              </div>
            </Panel>
          ))}
          {isAdding && (
            <Panel value={adding}>
              <PanelTitle className="mb-5">Add a server</PanelTitle>
              <AddServer
                addresses={servers.map(({ address }) => address)}
                busy={adding in connecting}
                inputRef={input}
                onAdd={(address) => connect(adding, address)}
                onCancel={stopAdding}
                onEdit={() => setNewProblem(undefined)}
              />
              {(newProblem || adding in connecting) && (
                <Connection step={connecting[adding]} problem={newProblem} onTry={() => connect(adding, newAddress, newProblem?.signIn)} onStop={() => stop(adding)} />
              )}
            </Panel>
          )}
        </Tabs.Root>
      )}
    </Card>
  );
}

function ServerTab({ value, name, icon, children }: { value: string; name: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <Tabs.Tab
      value={value}
      className="flex min-h-15 min-w-0 cursor-pointer flex-col justify-center gap-1.5 rounded-md px-3 py-2 text-left -outline-offset-2 outline-ring transition-colors not-data-active:hover:bg-muted focus-visible:outline-2 data-active:bg-chosen motion-reduce:transition-none"
    >
      <span className="flex w-full items-center gap-2 font-medium [&_svg]:size-4 [&_svg]:shrink-0">
        {icon}
        <span className="truncate" title={name}>
          {name}
        </span>
      </span>
      {children}
    </Tabs.Tab>
  );
}

function ServerState({ server: { tools, problem }, connecting }: { server: ToolServer; connecting: boolean }) {
  if (connecting) return <span className="text-xs font-medium text-blue-ink">Connecting</span>;
  if (problem) {
    return (
      <span className={cn("flex items-center gap-1.5 text-xs font-medium", problem.signIn ? "text-yellow-ink" : "text-red-ink")}>
        <svg viewBox="0 0 24 24" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={problem.signIn ? "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8v4.5M12 16h.01" : "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M15 9l-6 6M9 9l6 6"} />
        </svg>
        {/* Only a state. The button for it stands beside, in the details of the server. */}
        {problem.signIn ? "Not signed in" : "Not connected"}
      </span>
    );
  }
  return (
    <span className="text-xs text-muted-foreground tabular-nums">
      {tools.length} {tools.length === 1 ? "tool" : "tools"}
      {tools.some(({ news }) => news) && ", some new"}
    </span>
  );
}

function Panel({ value, children }: { value: string; children: ReactNode }) {
  return (
    <Tabs.Panel value={value} data-panel="" tabIndex={-1} className="min-w-0 p-4 outline-none @2xl:p-5 motion-safe:transition-opacity motion-safe:duration-200 motion-safe:starting:opacity-0">
      {children}
    </Tabs.Panel>
  );
}

function PanelTitle({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <h3 data-panel-title="" tabIndex={-1} className={cn("text-base font-semibold wrap-anywhere outline-none", className)}>
      {children}
    </h3>
  );
}

function Connection({ step, problem, onTry, onStop }: { step?: number; problem?: ServerProblem; onTry: () => void; onStop: () => void }) {
  const busy = step !== undefined;
  return (
    <div className="mt-5 rounded-lg bg-muted px-3 pt-4 pb-4 @lg:px-4">
      <ConnectionSteps step={step} problem={problem} />
      <div className="mt-5 flex min-h-9 flex-wrap items-center gap-x-4 gap-y-3 border-t pt-4">
        <div className="min-w-0 flex-1 basis-52">
          <p className="font-semibold text-pretty">{busy ? "Connecting" : problem?.title}</p>
          <p className="text-pretty text-muted-foreground">{busy ? "This takes a few seconds." : problem?.help}</p>
        </div>
        {/* One button for both, so the keyboard stays on it. */}
        <Button size="sm" variant={busy ? "secondary" : "default"} className="pointer-coarse:h-10" onClick={busy ? onStop : onTry}>
          {busy ? "Stop" : problem?.signIn ? "Sign in" : "Try again"}
        </Button>
      </div>
    </div>
  );
}

function Loading({ className }: { className?: string }) {
  return (
    <Card className={cn("@container w-full max-w-5xl gap-0 p-0 text-sm", className)}>
      <h2 className="p-4 pb-0 text-lg leading-6 font-semibold @2xl:p-5 @2xl:pb-0">Tool servers</h2>
      <p role="status" className="sr-only">
        Loading the servers
      </p>
      <div aria-hidden="true" className="mt-6 grid border-t @3xl:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="flex gap-6 overflow-hidden p-4 @max-3xl:border-b @3xl:flex-col @3xl:border-r">
          {[1, 2, 3].map((one) => (
            <div key={one} className="flex w-36 shrink-0 flex-col gap-2.5">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-2.5 w-16" />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-7 p-4 @2xl:p-5">
          {[32, 44, 36, 40].map((width) => (
            <div key={width} className="flex items-center justify-between gap-6">
              <Skeleton className="h-3.5" style={{ width: `${width}%` }} />
              <Skeleton className="h-8 w-49 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
