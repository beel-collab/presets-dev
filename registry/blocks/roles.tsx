"use client";

import { type KeyboardEvent, useMemo, useRef, useState } from "react";
import { Card } from "@/components/presets/card";
import { Checkbox } from "@/components/presets/checkbox";
import { type RoleChange, RolesReview, Sign } from "@/components/presets/roles-review";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Switch } from "@/components/presets/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { cn } from "@/lib/utils";

export interface Permission {
  id: string;
  /** Starts with a verb, such as "Delete projects". The review puts "Can now" in front of it. */
  name: string;
  /** This one makes no sense without the other. Turning it on also turns on the other. */
  needs?: string;
}

export interface WorkspaceRole {
  id: string;
  name: string;
  people: number;
  /** The ids of what the role may do. */
  allowed: string[];
  /** May always do everything, and cannot be changed. */
  locked?: boolean;
}

const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export interface RolesProps {
  roles: WorkspaceRole[];
  permissions: { title: string; list: Permission[] }[];
  /** Gets all roles, with the changes in them. Throw an error when it did not work. */
  onSave: (roles: WorkspaceRole[]) => Promise<unknown>;
}

export function Roles({ roles: first, permissions, onSave }: RolesProps) {
  const [saved, setSaved] = useState(first);
  const [roles, setRoles] = useState(first);
  // Other roles from outside. The same ones in a new list, or the ones that were just saved, must not undo what people are changing.
  const [loaded, setLoaded] = useState(first);
  if (!isSame(loaded, first)) {
    setLoaded(first);
    if (!isSame(saved, first)) {
      setSaved(first);
      setRoles(first);
    }
  }
  const open = roles.filter(({ locked }) => !locked);
  const locked = roles.find(({ locked }) => locked);
  const [phoneRole, setPhoneRole] = useState(open[0]?.id);
  /** The box that Tab goes to. The arrow keys move it. */
  const [place, setPlace] = useState({ row: 0, column: 0 });
  const title = useRef<HTMLHeadingElement>(null);
  const table = useRef<HTMLTableElement>(null);

  const all = useMemo(() => permissions.flatMap(({ list }) => list), [permissions]);
  const was = (roleId: string, id: string) => saved.find((role) => role.id === roleId)?.allowed.includes(id) ?? false;
  const changes = useMemo(
    () =>
      roles.flatMap((role): RoleChange[] => {
        const before = saved.find(({ id }) => id === role.id)?.allowed ?? [];
        return all.filter(({ id }) => before.includes(id) !== role.allowed.includes(id)).map((permission) => ({ role, permission, allowed: role.allowed.includes(permission.id) }));
      }),
    [roles, saved, all],
  );

  function set(roleId: string, permissionId: string, on: boolean) {
    const touched = new Set([permissionId]);
    // On: also what it needs. Off: also everything that needs it.
    for (let size = 0; size !== touched.size; ) {
      size = touched.size;
      for (const { id, needs } of all) if (needs && touched.has(on ? id : needs)) touched.add(on ? needs : id);
    }
    setRoles((now) => now.map((role) => (role.id === roleId ? { ...role, allowed: on ? [...new Set([...role.allowed, ...touched])] : role.allowed.filter((id) => !touched.has(id)) } : role)));
  }

  function move(event: KeyboardEvent) {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!step) return;
    event.preventDefault();
    const row = Math.min(Math.max(place.row + step[0], 0), all.length - 1);
    const column = Math.min(Math.max(place.column + step[1], 0), open.length - 1);
    setPlace({ row, column });
    table.current?.querySelector<HTMLElement>(`[data-place="${row} ${column}"]`)?.focus();
  }

  /** The bar with the changes goes away, so the keyboard continues where it was in the table. */
  function goBack() {
    const box = table.current?.querySelector<HTMLElement>("[data-place][tabindex='0']");
    (box?.offsetParent ? box : title.current)?.focus();
  }

  const phone = open.find(({ id }) => id === phoneRole) ?? open[0];

  return (
    <Card className="@container w-full max-w-4xl gap-0 p-0 text-sm">
      <div className="p-4 @2xl:px-5">
        <h2 ref={title} tabIndex={-1} className="text-lg font-semibold outline-none">Roles</h2>
        <p className="text-muted-foreground">Choose what each role can do. Nothing changes until you save.</p>
      </div>

      <div className="border-t @max-xl:hidden">
        <Table ref={table} label="What each role can do" role="grid" onKeyDown={move}>
          <TableHeader>
            <TableRow>
              <TableHead className="sticky left-0 z-1 w-full bg-card first:pl-4 @2xl:first:pl-5">
                <span className="sr-only">Permission</span>
              </TableHead>
              {roles.map(({ id, name, people, locked }) => (
                <TableHead key={id} className="h-14 min-w-28 py-3 text-center align-top">
                  <span className="block font-semibold text-foreground">{name}</span>
                  <span className="block text-xs font-normal tabular-nums">
                    {people} {people === 1 ? "person" : "people"}
                  </span>
                  {locked && <span className="block text-xs font-normal">Can always do everything</span>}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          {permissions.map(({ title, list }) => (
            <TableBody key={title} className="divide-y-0 border-b last:border-b-0 [&>tr+tr+tr]:border-t [&>tr:last-child>*]:h-13 [&>tr:last-child>*]:pt-2 [&>tr:last-child>*]:pb-4">
              <tr>
                <th scope="colgroup" colSpan={roles.length + 1} className="px-4 pt-4 pb-1.5 font-semibold @2xl:px-5">
                  <span className="sticky left-5 @2xl:left-6">{title}</span>
                </th>
              </tr>
              {list.map((permission) => {
                const row = all.indexOf(permission);
                return (
                  <TableRow key={permission.id}>
                    {/* Stays in place when many roles scroll sideways. The gradient is the hover color of the row. */}
                    <th scope="row" className="sticky left-0 z-1 h-9 min-w-40 bg-card px-3 py-2 font-normal text-pretty first:pl-4 @2xl:first:pl-5 [tr:hover>&]:bg-linear-to-r [tr:hover>&]:from-accent/60 [tr:hover>&]:to-accent/60">
                      {permission.name}
                    </th>
                    {roles.map((role) => {
                      const column = open.indexOf(role);
                      const on = role.allowed.includes(permission.id);
                      const changed = !role.locked && on !== was(role.id, permission.id);
                      return (
                        <TableCell key={role.id} className="h-10 text-center">
                          {role.locked ? (
                            <span className="inline-grid size-5 place-items-center rounded-full bg-green-soft align-middle text-green-ink">
                              <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M20 6 9 17l-5-5" />
                              </svg>
                              <span className="sr-only">Always</span>
                            </span>
                          ) : (
                            <span className="relative inline-flex align-middle">
                              <Checkbox
                                checked={on}
                                onCheckedChange={(next) => set(role.id, permission.id, next)}
                                onFocus={() => setPlace({ row, column })}
                                tabIndex={place.row === row && place.column === column ? 0 : -1}
                                data-place={`${row} ${column}`}
                                aria-label={`${role.name}: ${permission.name}${changed ? ", changed" : ""}`}
                              />
                              {/* The sign says what changed, before the review does. */}
                              <Sign
                                plus={on}
                                className={cn("absolute -top-0.5 left-full ml-2 transition-[opacity,scale] duration-150 motion-reduce:transition-none", !changed && "scale-50 opacity-0")}
                              />
                            </span>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          ))}
        </Table>
      </div>

      {/* On a phone people look at one role at a time. */}
      {phone && (
        <div className="border-t p-4 @xl:hidden">
          {/* More than four names do not fit side by side. */}
          {open.length > 4 ? (
            <Select value={phone.id} onValueChange={(next) => next && setPhoneRole(next)} items={open.map(({ id, name }) => ({ value: id, label: name }))}>
              <SelectTrigger aria-label="Role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {open.map(({ id, name }) => (
                  <SelectItem key={id} value={id}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <SegmentedControl aria-label="Role" className="w-full" options={open.map(({ id, name }) => ({ value: id, label: name }))} value={phone.id} onValueChange={setPhoneRole} />
          )}
          <p className="mt-3 text-muted-foreground">
            {phone.people} {phone.people === 1 ? "person has" : "people have"} this role.{locked && ` ${locked.name} can always do everything.`}
          </p>
          {permissions.map(({ title, list }) => (
            <section key={title} aria-label={title} className="mt-5">
              <h3 className="font-semibold">{title}</h3>
              <ul className="divide-y">
                {list.map(({ id, name }) => {
                  const on = phone.allowed.includes(id);
                  return (
                    <li key={id}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
                        <span className="min-w-0 flex-1">{name}</span>
                        {on !== was(phone.id, id) && <Sign plus={on} />}
                        <Switch checked={on} onCheckedChange={(next) => set(phone.id, id, next)} />
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <RolesReview
        changes={changes}
        onUndo={({ role, permission, allowed }) => set(role.id, permission.id, !allowed)}
        onDiscard={() => {
          setRoles(saved);
          goBack();
        }}
        onSave={async () => {
          await onSave(roles);
          setSaved(roles);
          goBack();
        }}
      />
    </Card>
  );
}
