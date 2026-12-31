"use client";

import { type ComponentProps, useId, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { CopyButton } from "@/components/presets/copy-button";
import { DropdownMenu, DropdownMenuCheckbox, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { TagInput } from "@/components/presets/tag-input";
import { cn } from "@/lib/utils";

export interface SharePerson {
  email: string;
  /** Leave it out until they join. */
  name?: string;
  src?: string;
  /** The id of a role. */
  role: string;
  /** Always has access. Nobody can change or remove them here. */
  owner?: boolean;
  /** The person who looks at this. */
  you?: boolean;
}

export interface ShareRole {
  id: string;
  /** Such as "Can edit". */
  name: string;
}

export type ShareChange =
  | { type: "invite"; emails: string[]; role: string }
  | { type: "role"; email: string; role: string }
  | { type: "remove"; email: string }
  | { type: "restore"; person: SharePerson }
  | { type: "link"; role: string | null };

export interface SharePanelProps extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  link: string;
  /** Who has access at the start. */
  people: SharePerson[];
  /** What anyone with the link can do at the start, or null when only the people in the list get in. */
  linkRole?: string | null;
  roles?: ShareRole[];
  /** Saves one change. It shows at once, and goes back when the promise fails. */
  onChange?: (change: ShareChange) => unknown;
}

const usualRoles: ShareRole[] = [
  { id: "edit", name: "Can edit" },
  { id: "comment", name: "Can comment" },
  { id: "view", name: "Can view" },
];

const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);

export function SharePanel({ link, people: firstPeople, linkRole: firstLinkRole = null, roles = usualRoles, onChange, className, ...props }: SharePanelProps) {
  const id = useId();
  const [people, setPeople] = useState(firstPeople);
  /** People taken out just now. Their row stays, with a way back. */
  const [removed, setRemoved] = useState<string[]>([]);
  const [linkRole, setLinkRole] = useState(firstLinkRole);
  const [emails, setEmails] = useState<string[]>([]);
  const [newRole, setNewRole] = useState(roles[0].id);
  const [isInviting, setIsInviting] = useState(false);
  const [problem, setProblem] = useState("");
  const [news, setNews] = useState("");
  const list = useRef<HTMLUListElement>(null);

  const nameOf = (role: string) => roles.find((one) => one.id === role)?.name ?? role;
  const row = (email: string) => list.current?.querySelector<HTMLElement>(`[data-email="${CSS.escape(email)}"]`);

  /** Shows the change at once. When saving fails, it goes back and says so. */
  async function save(change: ShareChange, show: () => void, undo: () => void, done: string, failed: string) {
    setProblem("");
    show();
    try {
      await onChange?.(change);
      setNews(done);
      return true;
    } catch {
      undo();
      setProblem(failed);
      return false;
    }
  }

  async function invite() {
    const known = (email: string) => people.some((person) => person.email.toLowerCase() === email.toLowerCase() && !removed.includes(person.email));
    const fresh = emails.filter((email) => !known(email));
    if (!fresh.length) {
      setProblem(emails.length > 1 ? "They all have access already." : `${emails[0]} has access already.`);
      return;
    }
    setProblem("");
    setIsInviting(true);
    try {
      await onChange?.({ type: "invite", emails: fresh, role: newRole });
      setPeople((old) => [...old.filter(({ email }) => !fresh.includes(email)), ...fresh.map((email) => ({ email, role: newRole }))]);
      setRemoved((old) => old.filter((email) => !fresh.includes(email)));
      // Somebody may have been added while it was being sent.
      setEmails((now) => now.filter((email) => !emails.includes(email)));
      setNews(fresh.length > 1 ? `${fresh.length} people invited` : `${fresh[0]} invited`);
      requestAnimationFrame(() => row(fresh[0])?.scrollIntoView({ block: "nearest" }));
    } catch {
      // The addresses stay, so nobody types them twice.
      setProblem("The invitation was not sent. Try again.");
    }
    setIsInviting(false);
  }

  function changeRole(person: SharePerson, role: string) {
    const set = (next: string) => setPeople((old) => old.map((one) => (one.email === person.email ? { ...one, role: next } : one)));
    const who = person.name ?? person.email;
    save({ type: "role", email: person.email, role }, () => set(role), () => set(person.role), `${who}: ${nameOf(role)}`, `The role of ${who} was not saved.`);
  }

  function remove(person: SharePerson) {
    const who = person.name ?? person.email;
    save(
      { type: "remove", email: person.email },
      () => {
        setRemoved((old) => [...old, person.email]);
        // The menu is gone with its button, so the focus goes to Undo in the same place.
        setTimeout(() => row(person.email)?.querySelector("button")?.focus(), 50);
      },
      () => setRemoved((old) => old.filter((email) => email !== person.email)),
      `${who} no longer has access`,
      `${who} was not removed.`,
    );
  }

  function restore(person: SharePerson) {
    const who = person.name ?? person.email;
    save(
      { type: "restore", person },
      () => {
        setRemoved((old) => old.filter((email) => email !== person.email));
        setTimeout(() => row(person.email)?.querySelector("button")?.focus(), 50);
      },
      () => setRemoved((old) => [...old, person.email]),
      `${who} has access again`,
      `${who} did not get access back.`,
    );
  }

  function changeLink(role: string | null) {
    const before = linkRole;
    save(
      { type: "link", role },
      () => setLinkRole(role),
      () => setLinkRole(before),
      role ? `Anyone with the link: ${nameOf(role)}` : "The link works only for invited people",
      "The link was not changed.",
    );
  }

  return (
    <div data-slot="share-panel" className={cn("@container w-full text-sm", className)} {...props}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (emails.length && !isInviting) invite();
        }}
      >
        <TagInput
          aria-label="Email addresses to invite"
          placeholder="Add people by email"
          inputMode="email"
          value={emails}
          onValueChange={(next) => {
            setEmails(next);
            setProblem("");
          }}
          validate={(email) => (isEmail(email) ? undefined : `“${email}” is not a full email address.`)}
        />
        {/* Shows when there is someone to invite. */}
        <div inert={!emails.length} className={cn("grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", emails.length ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
          <div className="min-h-0 overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-0.5 pt-2 pb-0.5">
              <RoleMenu label={`New people: ${nameOf(newRole)}`} role={newRole} roles={roles} onRole={setNewRole} align="start" />
              <Button type="submit" size="sm" loading={isInviting}>
                Invite{emails.length > 1 ? ` ${emails.length} people` : ""}
              </Button>
            </div>
          </div>
        </div>
      </form>
      <p role="alert" className="mt-2 text-destructive empty:hidden">
        {problem}
      </p>

      <h3 id={`${id}people`} className="mt-4 text-xs font-medium text-muted-foreground">
        People with access
      </h3>
      <ul ref={list} aria-labelledby={`${id}people`} className="-mx-2 mt-1 max-h-64 overflow-y-auto overscroll-contain px-2">
        {people.map((person) => {
          const isRemoved = removed.includes(person.email);
          return (
            <li key={person.email} data-email={person.email} className="flex min-h-11 items-center gap-3 py-1.5 @max-sm:gap-2">
              <Avatar name={person.name ?? person.email} src={person.src} size="sm" className={cn("transition-opacity", isRemoved && "opacity-40")} />
              <div className={cn("min-w-0 flex-1 transition-opacity", isRemoved && "text-muted-foreground")}>
                <p className="font-medium wrap-anywhere">
                  {person.name ?? <Address email={person.email} />}
                  {person.you && <span className="font-normal text-muted-foreground"> (you)</span>}
                </p>
                <p className="text-xs wrap-anywhere text-muted-foreground">{isRemoved ? "No longer has access" : person.name ? <Address email={person.email} /> : "Invited"}</p>
              </div>
              {isRemoved ? (
                <Button variant="ghost" size="sm" className="-mr-1 h-8" onClick={() => restore(person)}>
                  Undo<span className="sr-only"> removing {person.name ?? person.email}</span>
                </Button>
              ) : person.owner ? (
                <span className="shrink-0 text-xs text-muted-foreground">Owner</span>
              ) : (
                <RoleMenu
                  label={`${person.name ?? person.email}: ${nameOf(person.role)}`}
                  role={person.role}
                  roles={roles}
                  onRole={(role) => changeRole(person, role)}
                  onRemove={() => remove(person)}
                  removeLabel={person.you ? "Leave" : "Remove"}
                />
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-3 border-t pt-3">
        <div className="flex min-h-9 items-center gap-3">
          <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", linkRole ? "bg-green-soft text-green-ink" : "bg-secondary text-muted-foreground")}>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={linkRole ? "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.5 12h17M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" : "M6.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1.5 1.5 0 0 1 1.5-1.5ZM8 10.5V7.5a4 4 0 0 1 8 0v3"} />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <LinkMenu linkRole={linkRole} firstRole={roles[roles.length - 1].id} onChange={changeLink} />
            <p className="text-xs text-muted-foreground">{linkRole ? "No sign-in needed" : "The link works for the people above"}</p>
          </div>
          {linkRole && <RoleMenu label={`Anyone with the link: ${nameOf(linkRole)}`} role={linkRole} roles={roles} onRole={changeLink} />}
        </div>
        <CopyButton value={link} variant="secondary" className="mt-3 w-full">
          Copy link
        </CopyButton>
      </div>
      <p role="status" className="sr-only">
        {news}
      </p>
    </div>
  );
}

/** A long address goes on to a second line at the @, and not in the middle of a word. */
function Address({ email }: { email: string }) {
  const at = email.lastIndexOf("@");
  return (
    <>
      {email.slice(0, at)}
      <wbr />
      {email.slice(at)}
    </>
  );
}

const menuButton =
  "inline-flex h-8 cursor-pointer items-center gap-1 rounded-(--radius-button) px-2 whitespace-nowrap outline-ring transition-colors select-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 data-popup-open:bg-accent";

interface RoleMenuProps {
  label: string;
  role: string;
  roles: ShareRole[];
  onRole: (role: string) => void;
  onRemove?: () => void;
  removeLabel?: string;
  align?: "start" | "end";
}

function RoleMenu({ label, role, roles, onRole, onRemove, removeLabel, align = "end" }: RoleMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={label} className={cn(menuButton, "shrink-0 text-xs text-muted-foreground hover:text-foreground", align === "end" ? "-mr-2" : "-ml-1")}>
        {roles.find(({ id }) => id === role)?.name ?? role}
        <Chevron />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align}>
        {roles.map(({ id, name }) => (
          <DropdownMenuCheckbox key={id} checked={id === role} closeOnClick onCheckedChange={() => id !== role && onRole(id)}>
            {name}
          </DropdownMenuCheckbox>
        ))}
        {onRemove && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onRemove}>
              {removeLabel}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function LinkMenu({ linkRole, firstRole, onChange }: { linkRole: string | null; firstRole: string; onChange: (role: string | null) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={`Who can use the link: ${linkRole ? "Anyone with the link" : "Only invited people"}`} className={cn(menuButton, "-my-1 -ml-2 h-7 max-w-full font-medium")}>
        <span className="truncate">{linkRole ? "Anyone with the link" : "Only invited people"}</span>
        <Chevron />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuCheckbox checked={!linkRole} closeOnClick onCheckedChange={() => linkRole && onChange(null)}>
          Only invited people
        </DropdownMenuCheckbox>
        {/* Opening it to everyone starts with the least they can do. */}
        <DropdownMenuCheckbox checked={Boolean(linkRole)} closeOnClick onCheckedChange={() => !linkRole && onChange(firstRole)}>
          Anyone with the link
        </DropdownMenuCheckbox>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
