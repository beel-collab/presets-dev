"use client";

import { type KeyboardEvent, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { Drawer, DrawerBody, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import { EmptyState } from "@/components/presets/empty-state";
import { CloseIcon, ProjectDetails, ProjectName } from "@/components/presets/project-board-details";
import { ProjectRow, rowGrid } from "@/components/presets/project-board-row";
import { arrange, type Grouping, groupings, healthOf, type Order, orders, type Project, ProjectBoardContext, type SaveProject, useProjects } from "@/components/presets/project-board-state";
import { SearchField } from "@/components/presets/search-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { type SidebarFrame, SidebarLayout } from "@/components/presets/sidebar";
import { Skeleton } from "@/components/presets/skeleton";
import { toast } from "@/components/presets/toast";
import { cn } from "@/lib/utils";

const none: Project[] = [];

/** The menu on the left. Without links there is none, for when this page already stands inside your own frame. */
type Frame = Partial<SidebarFrame>;

export interface ProjectBoardProps extends Frame {
  /** The day it is for the person, as "YYYY-MM-DD". It decides what is late. */
  today: string;
  /** The name of the person who is signed in. It is on new projects and updates. */
  me: string;
  /** The names of everyone who can lead a project. */
  leads: string[];
  /** The projects to start with. They are read once, when loading is over. Without them, the page shows that it is loading. */
  projects?: Project[];
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
  /** Saves one project. Without a project, it was deleted. Throw an error when it did not work. */
  onSave: SaveProject;
}

const newId = () => `new-${Date.now()}`;
const wide = "(min-width: 80rem)";
function onWideChange(update: () => void) {
  const query = matchMedia(wide);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

/** All projects of a team: who leads them, how far they are, and what needs help. One opens beside the list. */
export function ProjectBoard({ loading: isLoading = false, ...props }: ProjectBoardProps) {
  const loading = isLoading || (!props.projects && !props.onRetry);
  const { today, me } = props;
  const { company = "", logo, links, bottomLinks, current = "", user = { name: props.me, email: "" }, accountLinks, onSignOut } = props;
  const leads = props.leads.join("\n");
  const known = useMemo(() => ({ today, me, leads: leads ? leads.split("\n") : [] }), [today, me, leads]);
  // A new list starts when loading ends, and takes the projects once. Later answers cannot overwrite what people did.
  const board = <Board key={loading ? "loading" : props.onRetry ? "failed" : "ready"} {...props} loading={loading} />;
  return (
    <ProjectBoardContext value={known}>
      {links ? (
        <SidebarLayout {...{ company, logo, links, bottomLinks, current, user, accountLinks, onSignOut }}>
          {board}
        </SidebarLayout>
      ) : (
        <main className="@container [--top:0rem]">{board}</main>
      )}
    </ProjectBoardContext>
  );
}

function Board({ today, me, leads, projects: first = none, loading, onRetry, onSave }: ProjectBoardProps) {
  const { projects, unsaved, change, add, remove } = useProjects(first, onSave);
  const [grouping, setGrouping] = useState<Grouping>("health");
  const [order, setOrder] = useState<Order>("end");
  const [search, setSearch] = useState("");
  const [folded, setFolded] = useState<string[]>([]);
  // On large screens one project is open from the start. On small ones, the sheet waits for a press.
  const [selected, setSelected] = useState<string | undefined>(() => arrange(first, "health", "end", today, leads)[0]?.projects[0]?.id);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [tabStop, setTabStop] = useState<string>();
  const [message, setMessage] = useState("");
  const isWide = useSyncExternalStore(onWideChange, () => matchMedia(wide).matches, () => true);
  const list = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const before = useRef<{ tops: Map<string, number>; focused?: string }>(undefined);
  /** What the sheet gives the focus back to. */
  const goBack = useRef<string>(undefined);
  /** The one that was just made. Its name gets the focus. */
  const newProject = useRef<string>(undefined);

  const words = search.toLowerCase().split(/\s+/);
  const shown = projects.filter(({ name, client, lead }) => words.every((word) => `${name} ${client} ${lead}`.toLowerCase().includes(word)));
  const groups = arrange(shown, grouping, order, today, leads);
  const rows = groups.flatMap(({ id, projects }) => (folded.includes(id) ? [] : projects));
  const open = projects.find(({ id }) => id === selected);
  const stop = [tabStop, selected].find((id) => rows.some((row) => row.id === id)) ?? rows[0]?.id;
  const count = (health: string) => projects.filter((project) => healthOf(project, today) === health).length;
  const [late, risk] = [count("late"), count("risk")];

  const rowButton = (id?: string) => list.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id ?? "")}"] [data-open]`);

  /** Call it right before rows change places. They then glide there. */
  function remember() {
    const all = list.current?.querySelectorAll<HTMLElement>("[data-row], [data-group]") ?? [];
    before.current = {
      tops: new Map([...all].map((element) => [element.dataset.row ?? `group ${element.dataset.group}`, element.getBoundingClientRect().top])),
      focused: document.activeElement?.closest<HTMLElement>("[data-row]")?.dataset.row,
    };
  }

  useLayoutEffect(() => {
    const old = before.current;
    before.current = undefined;
    if (!old || !list.current) return;
    // A row in another group is a new element, and the old one took the focus with it.
    if (old.focused && !list.current.contains(document.activeElement)) rowButton(old.focused)?.focus({ preventScroll: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timing = { duration: 380, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
    for (const element of list.current.querySelectorAll<HTMLElement>("[data-row], [data-group]")) {
      const from = old.tops.get(element.dataset.row ?? `group ${element.dataset.group}`);
      const moved = from === undefined ? 0 : from - element.getBoundingClientRect().top;
      if (moved) element.animate({ transform: [`translateY(${moved}px)`, "none"], zIndex: element.dataset.row === selected ? [2, 2] : [1, 1] }, timing);
      else if (from === undefined) element.animate({ opacity: [0, 1] }, { ...timing, duration: 200 });
    }
  });

  function edit(id: string, part: Partial<Project>, text?: string) {
    remember();
    change(id, part);
    if (text) setMessage(text);
  }

  function show(id: string, isKey: boolean) {
    goBack.current = id;
    newProject.current = undefined;
    setSelected(id);
    if (!isWide) setIsSheetOpen(true);
    // With the keyboard, people go on in the panel. Esc brings them back.
    else if (isKey) requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("[data-name]")?.focus());
  }

  function create() {
    const project: Project = { id: newId(), name: "New project", client: "", lead: me, milestones: [], updates: [] };
    remember();
    add(project);
    setSearch("");
    setFolded([]);
    show(project.id, false);
    newProject.current = project.id;
    requestAnimationFrame(() => {
      rowButton(project.id)?.scrollIntoView({ block: "nearest" });
      const name = panel.current?.querySelector<HTMLTextAreaElement>("[data-name]");
      name?.focus();
      name?.select();
    });
  }

  function erase(project: Project) {
    const at = rows.findIndex(({ id }) => id === project.id);
    const next = (rows[at + 1] ?? rows[at - 1])?.id;
    remember();
    remove(project.id);
    goBack.current = next;
    setSelected(isWide ? next : project.id);
    setIsSheetOpen(false);
    setMessage(`Deleted ${project.name}`);
    if (isWide) requestAnimationFrame(() => focusAfter()?.focus());
    toast(`Deleted “${project.name}”`, {
      action: {
        label: "Undo",
        onClick: () => {
          remember();
          add(project);
          setFolded([]);
          setSelected(project.id);
        },
      },
    });
  }

  function focusAfter() {
    return rowButton(goBack.current) ?? document.querySelector<HTMLElement>("[data-new-project]");
  }

  function clearSearch() {
    setSearch("");
    // The button goes away with the message, so the focus goes to the field.
    document.querySelector<HTMLElement>("[data-projects] input[type=search]")?.focus();
  }

  function closePanel() {
    goBack.current = selected;
    setSelected(undefined);
    requestAnimationFrame(() => focusAfter()?.focus());
  }

  function onRowKey(event: KeyboardEvent, id: string) {
    const at = rows.findIndex((row) => row.id === id);
    const next = { ArrowUp: rows[at - 1], ArrowDown: rows[at + 1], Home: rows[0], End: rows.at(-1) }[event.key];
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (!next) return;
    rowButton(next.id)?.focus();
    // The open panel follows, so people can read one project after the other.
    if (isWide && open) setSelected(next.id);
  }

  const details = open && (
    <ProjectDetails key={open.id} project={open} onChange={(part, text) => edit(open.id, part, text)} />
  );
  const title = open && <ProjectName key={open.id} name={open.name} onChange={(name) => edit(open.id, { name })} />;
  const deleteButton = open && (
    <Button variant="ghost" className="-ml-3 px-3 text-destructive hover:text-destructive" onClick={() => erase(open)}>
      Delete project
    </Button>
  );

  return (
    // The top bar of the small layout is 3.5rem high.
    <div data-projects className="flex h-[calc(100dvh-var(--top,3.5rem))] bg-background text-foreground @4xl:h-dvh">
      <div className="@container flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-3 border-b px-4 py-3 @2xl:px-6 @2xl:pt-4">
          <div className="flex min-w-0 flex-1 basis-40 items-baseline gap-3">
            <h1 className="text-xl font-semibold tracking-tight">Projects</h1>
            {!loading && !onRetry && projects.length > 0 && (
              <p className="truncate text-sm text-muted-foreground">
                {projects.length} in all, {late + risk === 0 ? "everything on track" : [late && `${late} late`, risk && `${risk} at risk`].filter(Boolean).join(", ")}
              </p>
            )}
          </div>
          <Button data-new-project size="sm" className="max-sm:h-9" disabled={loading || Boolean(onRetry)} onClick={create}>
            New project
          </Button>
          <div className="grid basis-full grid-cols-2 gap-2 @2xl:flex">
            <SearchField aria-label="Search projects" placeholder="Search projects" value={search} onValueChange={setSearch} className="col-span-2 @2xl:me-auto @2xl:max-w-64" />
            <View label="Group" value={grouping} options={groupings} onChange={(next) => (remember(), setGrouping(next), setFolded([]))} />
            <View label="Sort" value={order} options={orders} onChange={(next) => (remember(), setOrder(next))} />
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto pb-10">
          {!loading && !onRetry && groups.length > 0 && (
            <div aria-hidden="true" className={cn(rowGrid, "sticky top-0 z-3 hidden h-8 border-b bg-background text-xs text-muted-foreground @2xl:grid")}>
              <span className="col-span-2">Project</span>
              <span>Client</span>
              <span>Lead</span>
              <span>Milestones</span>
              <span className="hidden @4xl:block">Next</span>
              <span className="text-right">Ends</span>
            </div>
          )}
          <div ref={list} aria-busy={loading}>
            {onRetry && !loading ? (
              <EmptyState kind="error" as="h2" title="The projects did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} />
            ) : loading ? (
              Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="flex h-9 items-center gap-4 border-b px-4 @2xl:px-6">
                  <Skeleton className="size-4 shrink-0 rounded-full" />
                  <Skeleton style={{ width: `${30 + ((index * 7) % 20)}%` }} />
                  <Skeleton className="ml-auto h-2 w-40 shrink-0 @max-2xl:w-16" />
                </div>
              ))
            ) : projects.length === 0 ? (
              <EmptyState as="h2" title="No projects yet" description="Start one, give it a lead and a few milestones." action={<Button onClick={create}>New project</Button>} />
            ) : groups.length === 0 ? (
              <EmptyState kind="no-results" as="h2" title="No project matches" description={`Nothing with “${search}”.`} action={<Button variant="secondary" onClick={clearSearch}>Clear search</Button>} />
            ) : (
              groups.map((group) => {
                const isFolded = folded.includes(group.id);
                return (
                  <section key={group.id} aria-label={group.name}>
                    <h2 data-group={group.id} className={cn("relative z-1 border-b bg-muted", grouping === "none" && "sr-only")}>
                      <button
                        type="button"
                        aria-expanded={!isFolded}
                        onClick={() => {
                          remember();
                          setFolded(isFolded ? folded.filter((id) => id !== group.id) : [...folded, group.id]);
                        }}
                        className="flex h-8 pointer-coarse:h-9 w-full cursor-pointer items-center gap-2 px-4 text-left text-xs font-medium outline-ring @2xl:px-6 focus-visible:outline-2 focus-visible:-outline-offset-2"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", isFolded && "-rotate-90")}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m7 10 5 5 5-5" />
                        </svg>
                        <span className="truncate">{group.name}</span>
                        <span className="font-normal text-muted-foreground tabular-nums">{group.projects.length}</span>
                      </button>
                    </h2>
                    {!isFolded && (
                      <ul>
                        {group.projects.map((project) => (
                          <ProjectRow
                            key={project.id}
                            project={project}
                            isSelected={project.id === selected}
                            isUnsaved={unsaved.includes(project.id)}
                            isTabStop={project.id === stop}
                            onOpen={(isKey) => show(project.id, isKey)}
                            onFocus={() => setTabStop(project.id)}
                            onKeyDown={(event) => onRowKey(event, project.id)}
                          />
                        ))}
                      </ul>
                    )}
                  </section>
                );
              })
            )}
          </div>
        </div>
      </div>

        {open && !loading && !onRetry && (
          <aside
            ref={panel}
            aria-label={open.name}
            onKeyDown={(event) => {
              // A menu or a calendar that is open closes first.
              if (event.key === "Escape" && !event.defaultPrevented && event.currentTarget.contains(event.target as Node)) rowButton(open.id)?.focus();
            }}
            className="hidden w-92 shrink-0 flex-col border-l bg-background xl:flex"
          >
            {isWide && (
              <>
                <div className="flex shrink-0 items-start gap-2 px-4 pt-4 pb-3">
                  {title}
                  <Button variant="ghost" size="icon" aria-label="Close" onClick={closePanel} className="-mt-0.5 -mr-2 text-muted-foreground">
                    <CloseIcon />
                  </Button>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
                  {details}
                  <div className="mt-8 border-t pt-4">{deleteButton}</div>
                </div>
              </>
            )}
          </aside>
        )}

      <Drawer open={isSheetOpen && !isWide} onOpenChange={setIsSheetOpen} snapPoints={[0.75, 1]}>
        <DrawerContent
          // Only a new project starts in its name. For the others, a phone would open its keyboard over the sheet.
          initialFocus={() => sheet.current?.querySelector<HTMLElement>(newProject.current === selected ? "[data-name]" : "[data-title]")}
          finalFocus={() => focusAfter() ?? true}
        >
          {open && (
            <>
              <DrawerHeader ref={sheet}>
                <DrawerTitle data-title tabIndex={-1} className="sr-only">{open.name}</DrawerTitle>
                {title}
              </DrawerHeader>
              <DrawerBody>{details}</DrawerBody>
              <DrawerFooter className="justify-start">{deleteButton}</DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}

/** A choice with its own name inside, such as "Group: State". */
function View<Value extends string>({ label, value, options, onChange }: { label: string; value: Value; options: readonly { value: Value; label: string }[]; onChange: (value: Value) => void }) {
  return (
    <Select items={options} value={value} onValueChange={(next) => next !== null && onChange(next as Value)}>
      <SelectTrigger aria-label={label} className="@2xl:w-auto">
        <span className="flex min-w-0 gap-1.5">
          <span className="text-muted-foreground @max-[21rem]:sr-only">{label}</span>
          <SelectValue className="font-medium" />
        </span>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
