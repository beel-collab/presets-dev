"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/presets/dialog";
import { EmptyState } from "@/components/presets/empty-state";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Fold, type Member, MemberRow, RemovedRow, type Role, roles, useInOrder } from "@/components/presets/members-row";
import { SearchField } from "@/components/presets/search-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Skeleton } from "@/components/presets/skeleton";

export type MemberChange =
  | { type: "invite" | "role" | "send-again" | "remove"; member: Member }
  /** People pressed Undo. The member is back, with the same id and role. */
  | { type: "restore"; member: Member };

const none: Member[] = [];
/** Everything but the pictures. */
const contentOf = (people: Member[]) => JSON.stringify(people, (name, value) => (name === "icon" ? undefined : value));
const isSame = (a: Member[], b: Member[]) => contentOf(a) === contentOf(b);

export interface MembersProps {
  /** Leave it out while you load. */
  people?: Member[];
  /** Shows gray shapes while you load the people. */
  loading?: boolean;
  /** Saves one change. Throw an error when it did not work, and the change goes back. */
  onChange: (change: MemberChange) => Promise<unknown>;
}

export function Members({ people: given, loading: waitingForPeople, onChange }: MembersProps) {
  const loading = waitingForPeople || !given;
  const first = given ?? none;
  const [loaded, setLoaded] = useState(first);
  const [people, setPeople] = useState(first);
  const [search, setSearch] = useState("");
  /** People who were just removed. They keep their place until undo is over. */
  const [removed, setRemoved] = useState<Record<string, "undo" | "leaving">>({});
  // New people from outside, such as after loading. The same ones in a new list keep what was done here.
  if (!isSame(loaded, first)) {
    setLoaded(first);
    const next = [...first];
    // Undo is still there for people who were just removed, also when the new list has them no more.
    people.forEach((one, index) => {
      if (removed[one.id] && !next.some(({ id }) => id === one.id)) next.splice(index, 0, one);
    });
    setPeople(next);
  }
  const [problems, setProblems] = useState<Record<string, string>>({});
  /** The person who was just brought back. The focus goes there. */
  const [back, setBack] = useState<string>();
  const [inviting, setInviting] = useState<string | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const inOrder = useInOrder();
  /** The role your server has, while people choose another one. */
  const [savedRoles] = useState(() => new Map<string, Role>());

  const here = people.filter(({ id }) => !removed[id]);
  const joined = here.filter(({ name, agent }) => name && !agent).length;
  const waiting = here.filter(({ name }) => !name).length;
  const agents = here.length - joined - waiting;
  const owners = here.filter(({ role, name }) => role === "Owner" && name).length;
  const words = search.trim().toLowerCase();
  const found = people.filter(({ name = "", email, role, agent }) => `${name} ${email} ${role} ${agent ? "agent" : ""}`.toLowerCase().includes(words));
  const groups = [
    { label: "Pending invites", list: found.filter(({ name }) => !name) },
    { label: "Active members", list: found.filter(({ name, agent }) => name && !agent) },
    { label: "Agents", list: found.filter(({ agent }) => agent) },
  ].filter(({ list }) => list.length > 0);

  const setProblem = (id: string, text: string) => setProblems((all) => ({ ...all, [id]: text }));
  const mark = (id: string, state?: "undo" | "leaving") =>
    setRemoved((all) => {
      const next = { ...all };
      if (state) next[id] = state;
      else delete next[id];
      return next;
    });

  async function save(change: MemberChange, goBack: () => void) {
    setProblem(change.member.id, "");
    try {
      await inOrder(() => onChange(change));
      setProblem(change.member.id, "");
      return true;
    } catch {
      goBack();
      setProblem(change.member.id, "That didn’t save. Try again.");
      return false;
    }
  }

  function setRole(member: Member, role: Role) {
    const change = (next: Role, from?: Role) => setPeople((all) => all.map((one) => (one.id === member.id && (!from || one.role === from) ? { ...one, role: next } : one)));
    if (!savedRoles.has(member.id)) savedRoles.set(member.id, member.role);
    change(role);
    save({ type: "role", member: { ...member, role } }, () => change(savedRoles.get(member.id) ?? member.role, role)).then((worked) => {
      if (worked) savedRoles.set(member.id, role);
    });
  }

  function remove(member: Member) {
    setBack(undefined);
    mark(member.id, "undo");
    save({ type: "remove", member }, () => {
      // Undo may be over by now, but the person is still in the workspace.
      setPeople((all) => (all.some(({ id }) => id === member.id) ? all : [...all, member]));
      mark(member.id);
      setBack(member.id);
    });
  }

  function restore(member: Member) {
    mark(member.id);
    setBack(member.id);
    save({ type: "restore", member }, () => mark(member.id, "undo"));
  }

  /** Undo is over. The row closes, and then it is really gone. */
  function leave(id: string) {
    mark(id, "leaving");
    setTimeout(() => {
      setPeople((all) => all.filter((one) => one.id !== id));
      mark(id);
    }, 300);
  }

  function showEveryone() {
    setSearch("");
    // The button is gone, so the keyboard continues from the title.
    title.current?.focus();
  }

  function invite({ email, role }: { email: string; role: Role }) {
    const member: Member = { id: `invite-${email}`, email, role, since: new Date().toISOString().slice(0, 10) };
    setPeople((all) => [member, ...all]);
    setSearch("");
    setInviting(null);
    save({ type: "invite", member }, () => {});
  }

  return (
    <Card className="@container w-full max-w-4xl gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-center gap-3 p-4 @lg:px-4">
        <div className="min-w-0 flex-1">
          <h2 ref={title} tabIndex={-1} className="text-base leading-6 font-semibold outline-none">
            Members
          </h2>
          <p role="status" className="mt-0.5 text-sm text-muted-foreground tabular-nums">
            {loading ? "Loading members" : `${joined} ${joined === 1 ? "member" : "members"}${agents ? `, ${agents} ${agents === 1 ? "agent" : "agents"}` : ""}${waiting ? `, ${waiting} pending` : ""}`}
          </p>
        </div>
        <SearchField aria-label="Search members" placeholder="Search members" value={search} onValueChange={setSearch} disabled={loading} className="@max-lg:order-1 @lg:w-60" />
        <Dialog open={inviting !== null} onOpenChange={(open) => setInviting(open ? "" : null)}>
          <DialogTrigger render={<Button variant={people.length || loading ? "default" : "secondary"} disabled={loading} />}>Invite member</DialogTrigger>
          <InviteDialog first={inviting ?? ""} people={here} onInvite={invite} />
        </Dialog>
      </div>
      {loading ? (
        <ul aria-hidden="true" className="divide-y border-t">
          {[40, 32, 44, 36].map((width) => (
            <li key={width} className="flex h-12 items-center gap-3 px-4">
              <Skeleton className="size-7 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3" style={{ width: `${width}%` }} />
                <Skeleton className="h-2.5" style={{ width: `${width + 10}%` }} />
              </div>
              <Skeleton className="h-8 w-24" />
            </li>
          ))}
        </ul>
      ) : groups.length === 0 ? (
        <EmptyState
          className="border-t"
          kind={words ? "no-results" : "first"}
          title={words ? `No members match “${search.trim()}”` : "No members yet"}
          description={words.includes("@") ? "This person is not in the workspace." : words ? "Try a part of the name or the email." : "Invite the first person to work together."}
          action={
            words.includes("@") ? (
              <Button variant="secondary" onClick={() => setInviting(search.trim())}>
                Invite this person
              </Button>
            ) : words ? (
              <Button variant="secondary" onClick={showEveryone}>
                Clear search
              </Button>
            ) : (
              <Button onClick={() => setInviting("")}>Invite member</Button>
            )
          }
        />
      ) : (
        groups.map(({ label, list }) => (
          <section key={label} aria-label={label}>
            {/* One group needs no title. */}
            {(waiting > 0 || groups.length > 1) && (
              <h3 className="flex items-center gap-3 border-t bg-muted/60 px-4 py-2 text-xs font-medium text-muted-foreground @lg:pr-4 @lg:pl-4">
                <span className="flex-1">{label}</span>
                {list[0].name && <span className="w-32 @max-2xl:hidden">Joined</span>}
                {list[0].name && <span className="w-28 pl-2.25 @max-lg:hidden">Role</span>}
                {list[0].name && <span className="w-8 @max-lg:hidden" />}
              </h3>
            )}
            <ul className="divide-y border-t">
              {list.map((member) => (
                <li key={member.id}>
                  <Fold open={removed[member.id] !== "leaving"}>
                    {removed[member.id] ? (
                      <RemovedRow
                        text={member.name ? `${member.name} ${member.you ? "left" : "was removed"}.` : `The invite to ${member.email} was cancelled.`}
                        problem={problems[member.id]}
                        onUndo={() => restore(member)}
                        onGone={() => leave(member.id)}
                        nextFocus={title}
                      />
                    ) : (
                      <MemberRow
                        member={member}
                        takeFocus={back === member.id}
                        problem={problems[member.id]}
                        onlyOwner={member.role === "Owner" && Boolean(member.name) && owners === 1}
                        onRole={(role) => setRole(member, role)}
                        onRemove={() => remove(member)}
                        onSendAgain={() => save({ type: problems[member.id] ? "invite" : "send-again", member }, () => {})}
                      />
                    )}
                  </Fold>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </Card>
  );
}

function InviteDialog({ first, people, onInvite }: { first: string; people: Member[]; onInvite: (person: { email: string; role: Role }) => void }) {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Invite a member</DialogTitle>
        <DialogDescription>They get an email with a link to join.</DialogDescription>
      </DialogHeader>
      <Form<{ email: string; role: Role }> className="flex flex-col gap-5" onFormSubmit={({ email, role }) => onInvite({ email: email.trim(), role })}>
        <Field
          name="email"
          validate={(value) => {
            const known = people.find(({ email }) => email.toLowerCase() === String(value).trim().toLowerCase());
            return known ? (known.name ? `${known.name} is already here.` : "This person is already invited.") : null;
          }}
        >
          <FieldLabel>Email</FieldLabel>
          <Input type="email" defaultValue={first} autoComplete="off" required />
          <FieldError match="valueMissing">Enter an email.</FieldError>
          <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
          <FieldError match="customError" />
        </Field>
        <Field name="role">
          <FieldLabel>Role</FieldLabel>
          <Select<Role> defaultValue="Member">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(roles).map(([role, text]) => (
                <SelectItem key={role} value={role}>
                  <span className="block font-medium">{role}</span>
                  <span className="block text-xs text-muted-foreground">{text}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <Button type="submit">Send invite</Button>
        </DialogFooter>
      </Form>
    </DialogContent>
  );
}
