"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { actions, BulkActionsBar, orders as countOrders, type Phase } from "@/components/presets/bulk-actions-bar";
import { useSelection } from "@/components/presets/bulk-actions-selection";
import { type ActionId, type Filter, type Order, type OrderServer, type OrderStatus, type RunResult } from "@/components/presets/bulk-actions-server";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Checkbox } from "@/components/presets/checkbox";
import { EmptyState } from "@/components/presets/empty-state";
import { Pagination } from "@/components/presets/pagination";
import { SearchField } from "@/components/presets/search-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Skeleton } from "@/components/presets/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { cn } from "@/lib/utils";

const badges = { New: "blue", Shipped: "green", Canceled: "destructive" } as const;
const statuses: (OrderStatus | "All")[] = ["New", "Shipped", "Canceled", "All"];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format;
const writeDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format;

export interface BulkActionsProps {
  /** Your own object with load, run and undo. Make it outside of the component, so it stays the same. */
  server: OrderServer;
  pageSize?: number;
  /** The ids of the orders that are chosen from the start, for example when people come from a report. */
  defaultSelected?: string[];
  className?: string;
}

export function BulkActions({ server, pageSize = 10, defaultSelected, className }: BulkActionsProps) {
  const [filter, setFilter] = useState<Filter>({ search: "", status: "New" });
  const [page, setPage] = useState(1);
  /** Shows only the orders that did not work. */
  const [only, setOnly] = useState<string[]>();
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<{ key: string; orders: Order[]; total: number }>();
  const [failedKey, setFailedKey] = useState("");
  const [phase, setPhase] = useState<Phase>({ type: "select" });
  /** Why an order did not work. It shows in the row until the next try. */
  const [problems, setProblems] = useState<Record<string, string>>({});
  const stop = useRef<AbortController>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);

  const key = JSON.stringify([filter, page, pageSize, only, version]);
  const { orders = [], total = 0 } = data ?? {};
  const selection = useSelection(orders, total, defaultSelected);
  const isRunning = phase.type === "running";
  const hasBar = phase.type !== "select" || selection.count > 0;
  const allOnPage = orders.length > 0 && orders.every(({ id }) => selection.isSelected(id));

  useEffect(() => {
    let isOld = false;
    // Waits a moment, so typing does not send a question for every letter.
    const timer = setTimeout(async () => {
      try {
        const next = await server.load({ ...filter, page, pageSize, ids: only });
        if (isOld) return;
        // The last page can be gone after an action.
        if (!next.orders.length && next.total) setPage(Math.ceil(next.total / pageSize));
        else setData({ key, ...next });
      } catch {
        if (!isOld) setFailedKey(key);
      }
    }, 120);
    return () => {
      isOld = true;
      clearTimeout(timer);
    };
  }, [server, filter, page, pageSize, only, key]);

  useEffect(() => () => stop.current?.abort(), []);

  useEffect(() => {
    // The bar went away with the button that was pressed.
    if (!hasBar && hadFocus.current) title.current?.focus({ preventScroll: true });
    hadFocus.current = false;
  }, [hasBar]);

  function show(next: Partial<Filter>, ids?: string[]) {
    setFilter({ ...filter, ...next });
    setOnly(ids);
    setPage(1);
    // Rows that people cannot see anymore must not stay selected.
    if (ids) selection.select(ids);
    else selection.clear();
  }

  function close() {
    hadFocus.current = Boolean(bar.current?.contains(document.activeElement));
    setPhase({ type: "select" });
    if (phase.type === "select") selection.clear();
  }

  /** Runs one job with progress, a way to stop, and an error that says what to do. */
  async function work(label: string, of: number, canStop: boolean, job: (options: { signal: AbortSignal; onProgress: (done: number) => void }) => Promise<Phase>) {
    const controller = new AbortController();
    stop.current = controller;
    const running = { type: "running" as const, label, of, canStop };
    setPhase({ ...running, done: 0 });
    try {
      const result = await job({ signal: controller.signal, onProgress: (done) => setPhase((now) => ({ ...now, ...running, done })) });
      setPhase(result);
    } catch {
      setPhase({ type: "result", text: "The connection was lost", problem: "Check the list before you try again.", isError: true, failedIds: [] });
    }
    setVersion((now) => now + 1);
  }

  function run(id: ActionId) {
    const { doing, done, failed, ask } = actions[id];
    const { count } = selection;
    const target = selection.target(filter);
    work(`${doing} ${countOrders(count)}`, count, true, async (options) => {
      const result: RunResult = await server.run(id, target, options);
      const bad = result.failed.length;
      setProblems((old) => ({
        ...("ids" in target ? Object.fromEntries(Object.entries(old).filter(([one]) => !target.ids.includes(one))) : {}),
        ...Object.fromEntries(result.failed.map(({ id: one, reason }) => [one, reason])),
      }));
      selection.clear();
      const wasStopped = options.signal.aborted && result.done + bad < count;
      return {
        type: "result",
        text: `${wasStopped ? "Stopped. " : ""}${countOrders(result.done)} ${done}`,
        problem: bad ? `${bad} ${failed}` : undefined,
        failedIds: result.failed.map(({ id: one }) => one),
        undo: ask || !result.done ? undefined : { id: result.id, count: result.done },
      };
    });
  }

  function undo(id: string, count: number) {
    work("Putting them back", count, false, async (options) => {
      await server.undo(id, options);
      return { type: "result", text: `${countOrders(count)} ${count === 1 ? "is" : "are"} back`, failedIds: [] };
    });
  }

  const hasFailed = failedKey === key;
  const isLoading = data?.key !== key && !hasFailed;
  const heading = only ? `${countOrders(only.length)} to look at` : "Orders";
  return (
    <Card
      onKeyDown={(event) => {
        if (event.key !== "Escape" || isRunning || !hasBar || event.defaultPrevented) return;
        close();
      }}
      className={cn("@container w-full max-w-4xl gap-0 p-0", className)}
    >
      {/* The bar takes the place of the title and the filter, so nothing moves and nothing is covered. */}
      <div className="sticky top-0 z-10 grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-t-xl border-b bg-card *:col-start-1 *:row-start-1 @2xl:h-16">
        <div inert={hasBar} className={cn("flex flex-wrap items-center gap-3 p-4 transition-opacity duration-150 motion-reduce:transition-none @2xl:px-4", hasBar && "opacity-0")}>
          <h2 ref={title} tabIndex={-1} className="mr-auto font-semibold outline-none">
            {heading}
          </h2>
          {only ? (
            <Button variant="secondary" size="sm" onClick={() => show({})}>
              Show all orders
            </Button>
          ) : (
            <div className="flex gap-2 @max-2xl:w-full">
              <SearchField aria-label="Search orders" placeholder="Search" value={filter.search} onValueChange={(search) => show({ search })} className="min-w-0 flex-1 @2xl:w-60" />
              <Select value={filter.status} onValueChange={(status) => status && show({ status })}>
                <SelectTrigger aria-label="Status" className="w-28 shrink-0 @2xl:w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <div
          ref={bar}
          inert={!hasBar}
          className={cn("relative min-w-0 transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", !hasBar && "translate-y-1.5 opacity-0")}
        >
          <BulkActionsBar
            phase={phase}
            count={selection.count}
            total={total}
            isAll={selection.isAll}
            canSelectAll={allOnPage && !selection.isAll && total > selection.count}
            onSelectAll={() => (only ? selection.select(only) : selection.selectAll())}
            onChoose={(action) => (actions[action].ask ? setPhase({ type: "ask", action }) : run(action))}
            onConfirm={run}
            onBack={() => setPhase({ type: "select" })}
            onStop={() => {
              stop.current?.abort();
              setPhase((now) => (now.type === "running" ? { ...now, stopping: true } : now));
            }}
            onUndo={undo}
            onShowFailed={(ids) => {
              setPhase({ type: "select" });
              show({}, ids);
            }}
            onClose={close}
          />
        </div>
      </div>

      {hasFailed ? (
        <EmptyState
          kind="error"
          title="The orders did not load"
          description="Check your connection."
          action={
            <Button variant="secondary" onClick={() => setVersion(version + 1)}>
              Try again
            </Button>
          }
        />
      ) : data && !orders.length ? (
        <EmptyState
          kind={filter.search ? "no-results" : "first"}
          title={filter.search ? `No order matches “${filter.search.trim()}”` : "No orders here"}
          description={filter.search ? "Try a part of the name, or another status." : "Choose another status to see more."}
          action={
            <Button
              variant="secondary"
              onClick={() => {
                show({ search: "", status: "All" });
                title.current?.focus();
              }}
            >
              Show all orders
            </Button>
          }
        />
      ) : (
        <>
          <Table label="Orders" className={cn("transition-opacity duration-200", isLoading && data && "opacity-50")} aria-busy={isLoading}>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12 pr-0">
                  <Checkbox
                    aria-label="Select all orders on this page"
                    checked={allOnPage}
                    indeterminate={!allOnPage && orders.some(({ id }) => selection.isSelected(id))}
                    disabled={isRunning || !data}
                    onCheckedChange={(on) => {
                      setPhase({ type: "select" });
                      selection.mark(orders.map(({ id }) => id), on);
                    }}
                    className="align-middle after:-inset-4"
                  />
                </TableHead>
                <TableHead>Customer</TableHead>
                <TableHead className="@max-2xl:hidden">City</TableHead>
                <TableHead className="@max-xl:hidden">Day</TableHead>
                <TableHead>Status</TableHead>
                <TableHead align="end" className="@max-sm:hidden">
                  Total
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody {...(!isRunning && selection.handlers)}>
              {data
                ? orders.map((order, index) => (
                    <OrderRow
                      key={order.id}
                      order={order}
                      index={index}
                      problem={problems[order.id]}
                      isSelected={selection.isSelected(order.id)}
                      disabled={isRunning}
                      onSelect={(on) => {
                        // Selecting something new closes the last result.
                        setPhase({ type: "select" });
                        selection.toggle(index, on);
                      }}
                    />
                  ))
                : Array.from({ length: pageSize }, (_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={6} className="h-10">
                        <Skeleton className="h-3" style={{ width: `${70 - ((index * 13) % 30)}%` }} />
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
          <div className="border-t px-4 py-3 whitespace-nowrap">
            {!data && <div className="h-8" />}
            {data && <Pagination page={page} total={total} pageSize={pageSize} onPageChange={setPage} />}
          </div>
        </>
      )}
    </Card>
  );
}

interface OrderRowProps {
  order: Order;
  index: number;
  problem?: string;
  isSelected: boolean;
  disabled: boolean;
  onSelect: (on: boolean) => void;
}

function OrderRow({ order: { id, customer, city, items, total, status, day }, index, problem, isSelected, disabled, onSelect }: OrderRowProps) {
  return (
    <TableRow data-index={index} className={cn("transition-colors motion-reduce:transition-none", isSelected && "bg-muted in-[tbody]:hover:bg-muted")}>
      <TableCell data-check="" className="h-10 pr-0 select-none">
        <Checkbox aria-label={`Select order ${id} from ${customer}`} checked={isSelected} disabled={disabled} onCheckedChange={onSelect} className="align-middle after:-inset-4" />
      </TableCell>
      <TableCell className="w-full max-w-0 @2xl:w-2/5">
        <span className="block truncate font-medium">{customer}</span>
        <span className={cn("block truncate text-xs text-muted-foreground tabular-nums", problem && "text-destructive")}>
          {problem ?? (
            <>
              Order {id}, {items} {items === 1 ? "item" : "items"}
              <span className="@sm:hidden">, {money(total)}</span>
            </>
          )}
        </span>
      </TableCell>
      <TableCell className="text-muted-foreground @max-2xl:hidden">{city}</TableCell>
      <TableCell className="text-muted-foreground tabular-nums @max-xl:hidden">{writeDay(new Date(day))}</TableCell>
      <TableCell>
        <Badge variant={badges[status]}>{status}</Badge>
      </TableCell>
      <TableCell align="end" className="@max-sm:hidden">
        {money(total)}
      </TableCell>
    </TableRow>
  );
}
