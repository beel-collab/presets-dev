"use client";

import { type ReactNode, type Ref } from "react";
import { type Access, accesses } from "@/components/presets/api-keys-form";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/presets/dropdown-menu";
import { cn } from "@/lib/utils";

export interface ApiKey {
  id: string;
  name: string;
  /** The logo of the app that uses it. */
  icon?: ReactNode;
  /** The first and the last letters of the key. Never send more of it to the browser. */
  start: string;
  end: string;
  access: Access;
  /** Requests per month. null means no limit. */
  limit: number | null;
  /** Requests this month. */
  used: number;
  /** When it was last used, in words, such as "3 minutes ago". Leave it out when it was never used. */
  lastUsed?: string;
  /** The last day it works, as year-month-day. */
  ends?: string | null;
  /** Why it no longer works. */
  stopped?: "revoked" | "ended";
}

const number = new Intl.NumberFormat("en-US").format;
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format;

/** The same columns for the rows and for the line with their names. */
export const keyColumns = "@3xl:grid-cols-[minmax(0,1fr)_7.5rem_11rem_8rem_2rem]";

interface KeyRowProps {
  apiKey: ApiKey;
  editing: boolean;
  ref?: Ref<HTMLDivElement>;
  onEdit: () => void;
  onRevoke: () => void;
}

export function KeyRow({ apiKey, editing, ref, onEdit, onRevoke }: KeyRowProps) {
  const { name, icon, start, end, access, limit, used, lastUsed, ends, stopped } = apiKey;
  const full = limit !== null && used >= limit;

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="group"
      aria-label={name}
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_2rem] items-center gap-x-5 gap-y-2.5 py-3 pr-3 pl-4 text-xs text-muted-foreground -outline-offset-2 outline-ring focus-visible:outline-2 @lg:pr-4 @lg:pl-4",
        "@3xl:min-h-16 @3xl:gap-x-4", keyColumns,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {icon && <span aria-hidden="true" className={cn("grid size-8 shrink-0 place-items-center rounded-md border bg-card text-foreground transition-opacity [&_svg]:size-4.5", stopped && "opacity-50")}>{icon}</span>}
        <div className="min-w-0">
        <p title={name} className={cn("truncate text-sm font-medium transition-colors duration-300", !stopped && "text-foreground")}>
          {name}
        </p>
        <p translate="no" className="relative mt-0.5 w-fit max-w-full truncate font-mono leading-5">
          {start}••••{end}
          {/* A key that stops working is crossed out from left to right. */}
          {stopped && (
            <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px origin-left bg-foreground transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-x-0" />
          )}
        </p>
        </div>
      </div>
      {/* On a phone the facts stand under the name, each on its own line: what it may do, how much, and the last use. */}
      <div className="grid gap-y-2 @max-3xl:row-start-2 @3xl:contents">
        {stopped ? (
          <p className="@3xl:col-span-3">{stopped === "revoked" ? "Revoked" : `Expired${ends ? ` ${day(new Date(ends))}` : ""}`}</p>
        ) : (
          <>
            <Fact className="@max-3xl:flex @max-3xl:flex-wrap @max-3xl:items-center @max-3xl:gap-x-3 @max-3xl:gap-y-1.5">
              <Badge variant={access === "read" ? "outline" : "secondary"}>{accesses[access]}</Badge>
              {ends && <span className="@3xl:mt-1 @3xl:block">{`Expires ${day(new Date(ends))}`}</span>}
            </Fact>
            <Fact>
              <span className={cn("tabular-nums", full && "font-medium text-destructive")}>
                <span className="@3xl:sr-only">Requests: </span>
                {full ? `${number(limit)} limit reached` : limit === null ? `${number(used)}` : `${number(used)} of ${number(limit)}`}
              </span>
              {limit !== null && (
                <span aria-hidden="true" className="mt-1.5 block h-1 overflow-hidden rounded-full bg-secondary @max-3xl:max-w-64 @3xl:w-36">
                  <span className={cn("block h-full origin-left rounded-full", full ? "bg-destructive" : "bg-chart-1")} style={{ transform: `scaleX(${Math.min(used / limit, 1)})` }} />
                </span>
              )}
            </Fact>
            <Fact>
              <span className="@3xl:sr-only">Last used: </span>
              {lastUsed ?? "Never"}
            </Fact>
          </>
        )}
      </div>
      {stopped ? (
        <span className="@max-3xl:hidden" />
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon" className="size-8 text-muted-foreground @max-3xl:col-start-2 @max-3xl:row-start-1" aria-label={`Actions for ${name}`} />}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="5" cy="12" r="1.75" />
              <circle cx="12" cy="12" r="1.75" />
              <circle cx="19" cy="12" r="1.75" />
            </svg>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem disabled={editing} onClick={onEdit}>
              Edit key
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onRevoke}>
              Revoke key
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

function Fact({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("min-w-0", className)}>{children}</div>;
}
