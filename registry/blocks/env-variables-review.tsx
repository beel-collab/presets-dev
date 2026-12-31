"use client";

import { useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/presets/dialog";
import type { Environment, Values } from "@/components/presets/env-variables-editor";
import { cn } from "@/lib/utils";

export interface VariableChange {
  name: string;
  /** null means that the variable was not there, or will not be there. */
  before: Values | null;
  after: Values | null;
}

/** The environments where a value is different after the change. */
export const changedIn = ({ before, after }: VariableChange, environments: Environment[]) => environments.filter(({ id }) => before?.[id] !== after?.[id]);

interface ReviewDialogProps {
  changes: VariableChange[];
  environments: Environment[];
  onSave: () => Promise<unknown>;
  /** While it saves, the dialog stays open. */
  saving: boolean;
  failed: boolean;
  finalFocus: () => HTMLElement | null;
}

export function ReviewDialog({ changes, environments, onSave, saving, failed, finalFocus }: ReviewDialogProps) {
  const [shown, setShown] = useState(false);
  const live = environments.filter((one) => one.live && changes.some((change) => changedIn(change, [one]).length));
  const write = (value: string | undefined) => (value === undefined ? "Not set" : value === "" ? "Empty" : shown ? value : "••••••••");

  return (
    <DialogContent finalFocus={finalFocus} className="max-w-xl gap-5">
      <DialogHeader>
        <DialogTitle>
          Save {changes.length} {changes.length === 1 ? "change" : "changes"}?
        </DialogTitle>
        <DialogDescription>
          {live.length ? `This changes ${live.map(({ name }) => name).join(" and ")} too. ` : ""}Your app uses the new values after its next start.
        </DialogDescription>
      </DialogHeader>
      <ul className="-mx-5 min-h-24 divide-y overflow-y-auto border-y" tabIndex={0} aria-label="Changes">
        {changes.map((change) => (
          <li key={change.name} className="px-5 py-3 text-xs">
            <p className="flex items-baseline justify-between gap-4">
              <span className={cn("min-w-0 font-mono text-xs font-medium wrap-anywhere", !change.after && "line-through")}>{change.name}</span>
              <Badge variant={!change.before ? "green" : change.after ? "blue" : "destructive"}>{!change.before ? "New" : change.after ? "Changed" : "Removed"}</Badge>
            </p>
            {change.after && (
              <dl className="mt-2 grid gap-x-4 gap-y-1.5 sm:grid-cols-[6.5rem_minmax(0,1fr)]">
                {changedIn(change, environments).map(({ id, name }) => (
                  <div key={id} className="contents">
                    <dt className="text-muted-foreground">{name}</dt>
                    <dd className="font-mono wrap-anywhere whitespace-pre-wrap max-sm:mb-1.5">
                      {change.before && (
                        <>
                          <del className="text-muted-foreground no-underline">{write(change.before[id])}</del>
                          <span className="px-2 text-muted-foreground">
                            <span aria-hidden="true">→</span>
                            <span className="sr-only">to</span>
                          </span>
                        </>
                      )}
                      <ins className="no-underline">{write(change.after?.[id])}</ins>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ul>
      <DialogFooter className="sm:items-center">
        <Button variant="ghost" size="sm" className="text-muted-foreground sm:mr-auto sm:-ml-3" onClick={() => setShown(!shown)}>
          {shown ? "Hide values" : "Show values"}
        </Button>
        <p role="alert" className="text-sm text-destructive">
          {failed && "Nothing was saved. Try again."}
        </p>
        <DialogClose disabled={saving} render={<Button variant="secondary" />}>
          Go back
        </DialogClose>
        <Button loading={saving} onClick={onSave}>
          Save
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
