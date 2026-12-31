import { useRef, useState } from "react";

export interface TableSelection {
  count: number;
  /** The chosen rows, of those that are loaded. */
  ids: string[];
  /** Only there when people chose everything that matches on the server, also what is not loaded: the rows they took out again. */
  except?: string[];
  clear: () => void;
}

/** Some rows by id. With `all`, it is the other way around: everything that matches, without these. */
interface Chosen {
  all: boolean;
  ids: ReadonlySet<string>;
}

const nothing: Chosen = { all: false, ids: new Set() };

/** `rows` are all rows that are there, `order` the ids of those that people see now. */
export function useTableSelection(rows: { id: string }[], order: string[], total: number, serverSide: boolean) {
  const [{ all, ids }, setChosen] = useState(nothing);
  /** Where a range starts. */
  const anchor = useRef<string>(undefined);

  const isChosen = (id: string) => ids.has(id) !== all;
  const loaded = ids.size || all ? rows.filter(({ id }) => isChosen(id)).map(({ id }) => id) : [];
  // On the server a chosen row can be there without being loaded. Here, a row that is gone does not count.
  const count = all ? total - ids.size : serverSide ? ids.size : loaded.length;

  function mark(some: string[], on: boolean) {
    const next = new Set(ids);
    for (const id of some) {
      if (on === all) next.delete(id);
      else next.add(id);
    }
    setChosen({ all, ids: next });
  }
  const clear = () => setChosen(nothing);

  return {
    count,
    isAll: all,
    isChosen,
    mark,
    clear,
    chooseAll: () => setChosen({ all: true, ids: new Set() }),
    /** With Shift, also everything between this row and the last one. */
    toggle(id: string, on: boolean, withRange: boolean) {
      const from = withRange && anchor.current !== undefined ? order.indexOf(anchor.current) : -1;
      const to = order.indexOf(id);
      mark(from < 0 ? [id] : order.slice(Math.min(from, to), Math.max(from, to) + 1), on);
      anchor.current = id;
    },
    forActions: { count, ids: loaded, except: all ? [...ids] : undefined, clear } satisfies TableSelection,
  };
}
