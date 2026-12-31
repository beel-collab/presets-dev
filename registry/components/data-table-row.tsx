import { type CSSProperties, Fragment, memo } from "react";
import { Checkbox } from "@/components/presets/checkbox";
import { factWidths, type Group, groupHeight, type ShownColumn, valueOf, write } from "@/components/presets/data-table-rows";
import { TableCell, TableRow } from "@/components/presets/table";
import { cn } from "@/lib/utils";

/** Where a pinned column stays. The table keeps the distance in a variable, so rows do not change while people resize. */
export function pinStyle<Row>({ pin }: ShownColumn<Row>, index: number): CSSProperties | undefined {
  return pin && { [pin]: `var(--pin-${index})` };
}
/** The line next to pinned columns shows only while something is behind them. Each pinned cell also paints 2px past its outer side, above its line, because browsers round its place to whole dots and the text behind it would show there. */
export function pinClass<Row>({ pin, isEdge }: ShownColumn<Row>) {
  return cn(
    pin && "sticky z-1 bg-(--row)",
    pin === "left" && "shadow-[-2.5px_-0.5px_0_-0.5px_var(--row)]",
    pin === "right" && "shadow-[2.5px_-0.5px_0_-0.5px_var(--row)]",
    isEdge && pin === "left" && "in-data-[left]:shadow-[-2.5px_-0.5px_0_-0.5px_var(--row),1px_0_var(--border),8px_0_8px_-8px_var(--input)]",
    isEdge && pin === "right" && "in-data-[right]:shadow-[2.5px_-0.5px_0_-0.5px_var(--row),-1px_0_var(--border),-8px_0_8px_-8px_var(--input)]",
  );
}

export interface DataRowProps<Row> {
  row: Row;
  id: string;
  /** Its place in the table, counted from 1, with the header. */
  place: number;
  /** What it is called, for screen readers. */
  name: string;
  columns: ShownColumn<Row>[];
  height: number;
  /** The height the row has when it is not narrow. */
  rowHeight: number;
  isNarrow: boolean;
  /** Without it, rows cannot be chosen. */
  onChoose?: (id: string, on: boolean, withRange: boolean) => void;
  isChosen: boolean;
  /** Only one row at a time is reached with Tab. The arrow keys go to the others. */
  isStop: boolean;
  locale: string;
}

const tone =
  "bg-(--row) transition-none [--row:var(--card)] hover:[--row:color-mix(in_oklab,var(--accent)_60%,var(--card))] in-[tbody]:hover:bg-(--row) data-chosen:[--row:color-mix(in_oklab,var(--chosen)_40%,var(--card))] data-chosen:hover:[--row:color-mix(in_oklab,var(--chosen)_55%,var(--card))]";

function DataRowBase<Row>({ row, id, place, name, columns, height, rowHeight, isNarrow, onChoose, isChosen, isStop, locale }: DataRowProps<Row>) {
  const box = onChoose && (
    <Checkbox
      data-stop=""
      aria-label={`Select ${name}`}
      checked={isChosen}
      tabIndex={isStop ? 0 : -1}
      onCheckedChange={(on, { event }) => onChoose(id, on, "shiftKey" in event && Boolean(event.shiftKey))}
      className={cn("align-middle", isNarrow ? "after:-inset-4" : "after:-inset-3")}
    />
  );
  const content = (column: ShownColumn<Row>) => (column.cell ? column.cell(row) : write(valueOf(column, row), column, locale));
  const line = { role: "row", "aria-rowindex": place, "data-key": `row ${id}`, "data-chosen": isChosen || undefined };

  if (isNarrow) {
    const widths = factWidths(columns);
    const facts = columns.filter((column) => column.place === "fact");
    // With options at the right of the title, the actions stand at the end of the values.
    const hasLowActions = facts.length > 0 && columns.some(({ place }) => place === "second") && columns.at(-1)?.type === "actions";
    return (
      <TableRow {...line} style={{ height }} className={cn(tone, "relative flex flex-wrap content-start items-center border-b px-4 pt-3 hover:[--row:var(--card)]", onChoose && "pl-13")}>
        {box && (
          <TableCell role="cell" className="absolute inset-y-0 left-0 flex h-auto w-13 items-start p-0 pt-[1.1rem] select-none first:pl-4">
            {box}
          </TableCell>
        )}
        {columns.map((column) => (
          <Fragment key={column.id}>
            {/* The values start on a line of their own. */}
            {column === facts[0] && <td role="presentation" className="h-0 w-full p-0" />}
            {column.isTitle ? (
              <TableCell role="rowheader" style={{ height: rowHeight - 20 }} className="flex min-w-0 grow basis-px items-center p-0 first:pl-0 last:pr-0">
                <span className="min-w-0 flex-1 truncate">{content(column)}</span>
              </TableCell>
            ) : column.type === "actions" ? (
              <TableCell role="cell" className={cn("p-0 last:pr-0", hasLowActions ? "absolute right-2 bottom-2.5 flex h-11.5 items-center" : "-mr-2 h-auto shrink-0 pl-1")}>
                {content(column)}
              </TableCell>
            ) : column.place === "second" ? (
              <TableCell role="cell" className="h-auto max-w-2/5 shrink-0 truncate p-0 pl-2 last:pr-0">
                {content(column)}
              </TableCell>
            ) : (
              <TableCell role="cell" style={{ width: `calc((100% - ${hasLowActions ? 1.5 : 0}rem) * ${widths[facts.indexOf(column)] / 100})` }} className="h-11.5 p-0 pt-1.5 pr-1 last:pr-0">
                <span aria-hidden="true" className="block h-4 truncate text-xs text-muted-foreground">
                  {column.header}
                </span>
                <span className="flex h-6 items-center text-sm *:min-w-0">
                  <span className="truncate">{content(column)}</span>
                </span>
              </TableCell>
            )}
          </Fragment>
        ))}
      </TableRow>
    );
  }

  return (
    <TableRow {...line} style={{ height }} className={tone}>
      {box && (
        <TableCell role="cell" className="sticky left-0 z-1 h-auto border-b bg-(--row) p-0 shadow-[-2.5px_-0.5px_0_-0.5px_var(--row)] pl-4 select-none">
          {box}
        </TableCell>
      )}
      {columns.map((column, index) => (
        <TableCell
          key={column.id}
          role={column.isTitle ? "rowheader" : "cell"}
          align={column.type === "number" ? "end" : "start"}
          style={pinStyle(column, index)}
          className={cn("h-auto truncate border-b first:pl-4 last:pr-4", pinClass(column), column.type === "number" && "not-last:pr-9.5", column.type === "actions" && "px-2 text-center last:pr-2")}
        >
          {content(column)}
        </TableCell>
      ))}
    </TableRow>
  );
}
/** Scrolling only draws the rows that are new. */
export const DataRow = memo(DataRowBase) as typeof DataRowBase;

export interface GroupRowProps<Row> {
  group: Group<Row>;
  place: number;
  /** How many columns it goes over. */
  span: number;
  isNarrow: boolean;
  onToggle: (value: string) => void;
  /** Without it, groups cannot be chosen. */
  onChoose?: (on: boolean) => void;
  chosen: number;
  isStop: boolean;
  locale: string;
}

/** The title of a group. It stays at the top while its rows scroll. */
export function GroupRow<Row>({ group: { value, label, icon, rows, isOpen }, place, span, isNarrow, onToggle, onChoose, chosen, isStop, locale }: GroupRowProps<Row>) {
  const count = new Intl.NumberFormat(locale).format(rows.length);
  return (
    <TableRow role="row" aria-rowindex={place} data-key={`group ${value}`} style={{ height: groupHeight }} className={cn("sticky z-2 in-[tbody]:hover:bg-transparent", isNarrow ? "top-11 block" : "top-10")}>
      <TableCell role="cell" colSpan={span} className={cn("h-auto border-b bg-muted p-0 first:pl-0 last:pr-0", isNarrow && "block")}>
        <div style={{ height: groupHeight - 1 }} className="sticky left-0 flex w-(--room) items-center pr-4">
          {onChoose && (
            <span className={cn("flex shrink-0 pl-4", isNarrow ? "w-13" : "w-11")}>
              <Checkbox aria-label={`Select all ${count} in ${label}`} tabIndex={isStop ? 0 : -1} checked={chosen === rows.length} indeterminate={chosen > 0 && chosen < rows.length} onCheckedChange={(on) => onChoose(on)} className="after:-inset-3" />
            </span>
          )}
          <button
            type="button"
            data-stop=""
            aria-expanded={isOpen}
            tabIndex={isStop ? 0 : -1}
            onClick={() => onToggle(value)}
            className={cn("flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 font-medium outline-ring select-none focus-visible:outline-2 focus-visible:-outline-offset-2", !onChoose && "pl-4")}
          >
            <svg viewBox="0 0 24 24" className={cn("-ml-0.5 size-4 shrink-0 text-muted-foreground transition-[rotate] duration-150 motion-reduce:transition-none", isOpen && "rotate-90")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
            {icon}
            <span className="truncate">{label}</span>
            <span className="font-normal text-muted-foreground tabular-nums">
              {count}
              <span className="sr-only"> {rows.length === 1 ? "row" : "rows"}</span>
            </span>
          </button>
        </div>
      </TableCell>
    </TableRow>
  );
}
