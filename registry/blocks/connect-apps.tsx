"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { ChipGroup } from "@/components/presets/chip-group";
import { matchTitle } from "@/components/presets/command-search";
import { ConnectPanel, type PanelView } from "@/components/presets/connect-apps-panel";
import { AppMark, type ConnectableApp, type Connection, type SettingValue } from "@/components/presets/connect-apps-parts";
import { Drawer, DrawerContent } from "@/components/presets/drawer";
import { EmptyState } from "@/components/presets/empty-state";
import { SearchField } from "@/components/presets/search-field";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

/** How the visit to the other app ended. */
export type Visit = { status: "connected"; connection: Connection } | { status: "cancelled" } | { status: "refused"; reason?: string };

/** Your own server calls. Throw an error when something did not work. */
export interface ConnectServer {
  /** Sends people to the other app, and resolves when they are back. The signal tells you that people pressed Cancel. */
  connect: (app: ConnectableApp, signal: AbortSignal) => Promise<Visit>;
  saveSetting: (app: ConnectableApp, id: string, value: SettingValue) => Promise<unknown>;
  /** Takes back the permission at the other app and throws away its tokens. */
  disconnect: (app: ConnectableApp) => Promise<unknown>;
}

const noApps: ConnectableApp[] = [];
const noConnections: Record<string, Connection> = {};

export interface ConnectAppsProps {
  /** Everything people can connect. Leave it out while you load. */
  apps?: ConnectableApp[];
  /** What is connected now, by the id of the app. Leave it out while you load. */
  connections?: Record<string, Connection>;
  /** The name of the company or team, as people know it. */
  owner: string;
  /** Shows gray shapes, also when apps or connections are missing. */
  loading?: boolean;
  calls: ConnectServer;
  /** People just came back from the other app to a new page. Opens the panel with how it ended. */
  visited?: { app: string; status: Visit["status"]; reason?: string };
}

/** Few enough to see at once, so searching would only be in the way. */
const few = 8;
const someConnected = 5;
const someOthers = 6;
/** One more press for one or two more is not worth it. */
const cut = <Item,>(list: Item[], size: number) => (list.length > size + 3 ? list.slice(0, size) : list);

export function ConnectApps({ apps: givenApps, connections: given, owner, loading: isLoading, calls: call, visited }: ConnectAppsProps) {
  const apps = givenApps ?? noApps;
  const first = given ?? noConnections;
  const loading = isLoading || !givenApps || !given;
  const [loaded, setLoaded] = useState(first);
  const [connections, setConnections] = useState(first);
  // The same connections in a new object do not undo what people changed since.
  if (loaded !== first) {
    setLoaded(first);
    if (JSON.stringify(loaded) !== JSON.stringify(first)) setConnections(first);
  }
  const [words, setWords] = useState("");
  const [kind, setKind] = useState<string[]>([]);
  const [all, setAll] = useState({ connected: false, others: false });
  const [panel, setPanel] = useState<{ app: string; view: PanelView; fresh?: boolean; reason?: string } | undefined>(
    visited && { app: visited.app, view: visited.status === "connected" ? "settings" : visited.status, fresh: visited.status === "connected", reason: visited.reason },
  );
  const [open, setOpen] = useState(visited !== undefined);
  const [leaving, setLeaving] = useState<"idle" | "busy" | "failed">("idle");
  const [message, setMessage] = useState("");
  const card = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const panelTitle = useRef<HTMLHeadingElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const visit = useRef<AbortController>(null);
  /** The last save of each app. The next one waits for it, so an older setting never wins. */
  const saves = useRef(new Map<string, Promise<unknown>>());

  const isConnected = ({ id }: ConnectableApp) => id in connections;
  const problem = ({ id }: ConnectableApp) => connections[id]?.problem;
  const query = words.trim();
  const found = query
    ? apps
        .flatMap((app) => {
          const match = matchTitle(query, app.name, `${app.kind} ${app.description}`);
          return match ? [{ app, score: match.score }] : [];
        })
        .sort((a, b) => b.score - a.score)
        .map(({ app }) => app)
    : apps;
  // Those that need help come first.
  const connected = found.filter(isConnected).sort((a, b) => Number(Boolean(problem(b))) - Number(Boolean(problem(a))));
  const others = found.filter((app) => !isConnected(app));
  const kinds = [...new Set(others.map((app) => app.kind))];
  // A kind that is no longer there, after searching or connecting, must not hide everything.
  const chosen = kind.filter((one) => kinds.includes(one));
  const ofKind = others.filter((app) => chosen.length === 0 || chosen.includes(app.kind));
  const shownConnected = all.connected || query ? connected : cut(connected, someConnected);
  const shownOthers = all.others ? ofKind : cut(ofKind, someOthers);
  const total = apps.filter(isConnected).length;
  const broken = apps.filter(problem).length;

  const app = panel && apps.find(({ id }) => id === panel.app);
  const rowOf = (id: string) => card.current?.querySelector<HTMLElement>(`[data-app="${CSS.escape(id)}"]`);

  /** Shows the next step in the panel and puts the keyboard on its title, so it is read out. */
  function go(next: NonNullable<typeof panel>) {
    flushSync(() => setPanel(next));
    panelTitle.current?.focus({ preventScroll: true });
  }

  function start(id: string, view: PanelView) {
    setLeaving("idle");
    setMessage("");
    setPanel({ app: id, view });
    setOpen(true);
  }

  async function connect(one: ConnectableApp) {
    const mine = new AbortController();
    visit.current?.abort();
    visit.current = mine;
    go({ app: one.id, view: "visit" });
    let end: Visit | undefined;
    try {
      end = await call.connect(one, mine.signal);
    } catch {}
    // People stopped waiting, or started again.
    if (mine.signal.aborted) return;
    visit.current = null;
    if (!end) return go({ app: one.id, view: "failed" });
    if (end.status !== "connected") return go({ app: one.id, view: end.status, reason: end.status === "refused" ? end.reason : undefined });
    const { connection } = end;
    const again = one.id in connections;
    // Connecting again keeps what people had set. New ones go to the top.
    setConnections(({ [one.id]: before, ...rest }) => ({ [one.id]: before ? { ...connection, values: { ...connection.values, ...before.values } } : connection, ...rest }));
    setMessage(`${one.name} is connected${again ? " again" : ""}.`);
    go({ app: one.id, view: "settings", fresh: true });
  }

  function stopVisit() {
    visit.current?.abort();
    visit.current = null;
  }

  useEffect(() => {
    // Back from the other app with the back button: the browser shows this page as it was, still waiting.
    function comeBack(event: PageTransitionEvent) {
      if (!event.persisted || !visit.current) return;
      visit.current.abort();
      visit.current = null;
      setPanel((now) => now && { ...now, view: "cancelled" });
    }
    window.addEventListener("pageshow", comeBack);
    return () => {
      window.removeEventListener("pageshow", comeBack);
      visit.current?.abort();
    };
  }, []);

  async function disconnect(one: ConnectableApp) {
    setLeaving("busy");
    try {
      await call.disconnect(one);
    } catch {
      return setLeaving("failed");
    }
    setConnections((now) => Object.fromEntries(Object.entries(now).filter(([id]) => id !== one.id)));
    setMessage(`${one.name} is disconnected.`);
    setOpen(false);
  }

  function clear() {
    setWords("");
    setKind([]);
    search.current?.focus();
  }

  return (
    <Card ref={card} className="@container w-full max-w-4xl gap-0 overflow-hidden p-0 text-sm">
      <div className="flex flex-col gap-4 p-4 @2xl:flex-row @2xl:items-center @2xl:p-5">
        <div className="mr-auto min-w-0">
          <h2 ref={title} tabIndex={-1} className="text-lg leading-6 font-semibold outline-none">
            Connected apps
          </h2>
          <p className="mt-0.5 text-pretty text-muted-foreground">
            {loading
              ? "Loading your apps"
              : broken > 0
                ? `${broken} of ${total} ${broken === 1 ? "needs" : "need"} your attention.`
                : total > 0
                  ? `${total} ${total === 1 ? "app works" : "apps work"} with ${owner}.`
                  : `Let the tools you already use work with ${owner}.`}
          </p>
        </div>
        {apps.length > few && (
          <SearchField
            ref={search}
            aria-label="Search apps"
            placeholder="Search apps"
            disabled={loading}
            value={words}
            onValueChange={(next) => {
              setWords(next);
              setAll((now) => ({ ...now, others: false }));
            }}
            className="@2xl:w-64"
          />
        )}
      </div>
      <p role="status" className="sr-only">
        {query && found.length > 0 ? `${found.length} ${found.length === 1 ? "app" : "apps"} found` : message}
      </p>

      {loading ? (
        <ul aria-hidden="true" className="divide-y border-t">
          {[32, 24, 40].map((width) => (
            <li key={width} className="flex h-18 items-center gap-3.5 px-4 @2xl:px-5">
              <Skeleton className="size-10 shrink-0 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2.5">
                <Skeleton className="h-3" style={{ width: `${width}%` }} />
                <Skeleton className="h-2.5 w-36" />
              </div>
            </li>
          ))}
        </ul>
      ) : apps.length === 0 ? (
        <EmptyState className="border-t" title="No apps yet" description="Apps you can connect will show up here." />
      ) : found.length === 0 ? (
        <EmptyState
          kind="no-results"
          className="border-t"
          title={`No app for “${query}”`}
          description="Try another name, or what it should do, such as shipping."
          action={
            <Button variant="secondary" onClick={clear}>
              Show all apps
            </Button>
          }
        />
      ) : (
        <>
          {connected.length > 0 && (
            <section aria-label="Connected" className="border-t">
              <ul className="divide-y">
                {shownConnected.map((one) => (
                  <li key={one.id} className="transition-[opacity,translate] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:-translate-y-3 starting:opacity-0">
                    <ConnectedRow
                      app={one}
                      connection={connections[one.id]}
                      onOpen={() => start(one.id, "settings")}
                      onAgain={() => {
                        start(one.id, "visit");
                        connect(one);
                      }}
                    />
                  </li>
                ))}
              </ul>
              {shownConnected.length < connected.length && (
                <ShowAll
                  onClick={() => {
                    const next = connected[someConnected].id;
                    flushSync(() => setAll((now) => ({ ...now, connected: true })));
                    rowOf(next)?.focus();
                  }}
                >
                  Show {connected.length - shownConnected.length} more connected
                </ShowAll>
              )}
            </section>
          )}
          {others.length > 0 && (
            <section aria-labelledby="connect-apps-more" className="border-t p-4 @2xl:p-5">
              <h3 id="connect-apps-more" className="text-base font-semibold">
                {total > 0 ? "More apps" : "Apps"}
              </h3>
              {apps.length > few && kinds.length > 1 && (
                <ChipGroup
                  aria-label="Kinds of apps"
                  // With little room it is one line that people push sideways, up to the edges of the card.
                  className="mt-3 @max-md:-mx-4 @max-md:w-auto @max-md:**:data-[slot=chip-group]:flex-nowrap @max-md:**:data-[slot=chip]:px-3.5 @max-md:**:data-[slot=chip-group]:gap-1.5 @max-md:**:data-[slot=chip-group]:px-4"
                  options={kinds.map((one) => ({ value: one, label: one }))}
                  multiple={false}
                  value={chosen}
                  onValueChange={(next) => {
                    setKind(next);
                    setAll((now) => ({ ...now, others: false }));
                  }}
                />
              )}
              <ul className="mt-4 grid gap-x-3 @max-md:-mx-4 @max-md:divide-y @max-md:border-y @md:grid-cols-2 @md:gap-y-3 @3xl:grid-cols-3">
                {shownOthers.map((one) => (
                  <AppCard key={one.id} app={one} onConnect={() => start(one.id, "ask")} />
                ))}
              </ul>
              {shownOthers.length < ofKind.length && (
                <ShowAll
                  onClick={() => {
                    const next = ofKind[someOthers].id;
                    flushSync(() => setAll((now) => ({ ...now, others: true })));
                    rowOf(next)?.focus();
                  }}
                >
                  Show all {ofKind.length}
                </ShowAll>
              )}
            </section>
          )}
        </>
      )}

      {/* It stays open while disconnecting, so nobody misses that an app is still connected. */}
      <Drawer
        open={open && app !== undefined}
        snapPoints={fullHeight}
        onOpenChange={(next) => {
          if (leaving === "busy") return;
          if (!next) stopVisit();
          setOpen(next);
        }}
      >
        {app && panel && (
          <DrawerContent initialFocus={panelTitle} finalFocus={() => rowOf(app.id) ?? title.current}>
            <ConnectPanel
              app={app}
              owner={owner}
              view={panel.view}
              fresh={panel.fresh ?? false}
              reason={panel.reason}
              connection={connections[app.id]}
              leaving={leaving}
              titleRef={panelTitle}
              onVisit={() => connect(app)}
              onClose={() => setOpen(false)}
              onView={(view) => {
                stopVisit();
                setLeaving("idle");
                go({ app: app.id, view });
              }}
              onSave={async (id, value) => {
                const save = (saves.current.get(app.id) ?? Promise.resolve()).then(() => call.saveSetting(app, id, value));
                saves.current.set(app.id, save.catch(() => {}));
                await save;
                setConnections((now) => (now[app.id] ? { ...now, [app.id]: { ...now[app.id], values: { ...now[app.id].values, [id]: value } } } : now));
              }}
              onLeave={() => disconnect(app)}
            />
          </DrawerContent>
        )}
      </Drawer>
    </Card>
  );
}

const fullHeight = [1];

/** The whole row opens the settings. Connecting again is one press away. */
function ConnectedRow({ app, connection, onOpen, onAgain }: { app: ConnectableApp; connection: Connection; onOpen: () => void; onAgain: () => void }) {
  const { by, since, account, problem } = connection;
  return (
    <div className="relative flex flex-wrap items-center gap-x-3.5 gap-y-3 px-4 py-4 transition-colors has-[[data-app]:hover]:bg-accent/50 @2xl:px-5">
      <AppMark app={app} className="self-start" />
      <div className={cn("min-w-0 flex-1", problem && "@max-xl:basis-[calc(100%-3.5rem)] @max-xl:pr-8")}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <button
            type="button"
            data-app={app.id}
            aria-label={`${app.name}, settings`}
            onClick={onOpen}
            className="cursor-pointer rounded-sm text-left font-semibold outline-none wrap-anywhere after:absolute after:inset-0 after:-outline-offset-2 after:outline-ring focus-visible:after:outline-2"
          >
            {app.name}
          </button>
          {problem && <Badge variant="yellow">Not working</Badge>}
        </div>
        <p className="text-pretty text-muted-foreground wrap-anywhere">{problem ?? account}</p>
        {!problem && <p className="text-muted-foreground @2xl:hidden">Connected by {by}</p>}
      </div>
      {problem ? (
        <Button size="sm" className="relative z-10 @max-xl:ml-13.5" aria-label={`Connect again, ${app.name}`} onClick={onAgain}>
          Connect again
        </Button>
      ) : (
        <p className="w-52 shrink-0 text-muted-foreground @max-2xl:hidden">
          <span className="block text-foreground">Connected by {by}</span>
          <span className="block">{since}</span>
        </p>
      )}
      <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground @max-xl:absolute @max-xl:top-7 @max-xl:right-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m9 6 6 6-6 6" />
      </svg>
    </div>
  );
}

function AppCard({ app, onConnect }: { app: ConnectableApp; onConnect: () => void }) {
  return (
    // On a phone the text stands under the name and the button, over the whole width.
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-2.5 px-4 py-4 @md:flex @md:flex-wrap @md:gap-3.5 @md:content-start @md:items-start @md:justify-between @md:rounded-xl @md:border @md:p-4">
      <AppMark app={app} />
      <div className="contents min-w-0 @md:order-last @md:block @md:w-full @md:flex-none">
        <h4 className="font-semibold wrap-anywhere">{app.name}</h4>
        <p className="text-pretty text-muted-foreground @max-md:order-last @max-md:col-span-full @md:mt-0.5">{app.description}</p>
      </div>
      <Button variant="secondary" size="sm" data-app={app.id} aria-label={`Connect ${app.name}`} onClick={onConnect}>
        Connect
      </Button>
    </li>
  );
}

function ShowAll({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <div className="flex justify-center p-3 last:pb-0">
      <Button variant="secondary" size="sm" onClick={onClick}>
        {children}
      </Button>
    </div>
  );
}
