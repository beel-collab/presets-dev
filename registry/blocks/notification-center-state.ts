import { type ReactNode, useEffect, useRef, useState } from "react";

export interface NotificationAction {
  id: string;
  /** What the button says, such as "Approve". */
  label: string;
  /** Takes the place of the buttons afterwards, such as "You approved it". */
  result: string;
  /** Asks for a text first. The text goes to the server with the action. */
  asksForText?: boolean;
}

export interface NotificationItem {
  id: string;
  /** Who did it. */
  person?: { name: string; src?: string };
  /** An SVG for things that no person did: the logo of the app or the agent it came from. */
  icon?: ReactNode;
  /** What happened. With a person, it goes on after the name: "asked you to approve invoice 2041". */
  title: string;
  /** A few words from the comment, or the reason. Two lines are shown. */
  text?: string;
  /** When it happened: an ISO string, a Date or milliseconds. */
  at: string | Date | number;
  /** The page it is about. */
  href?: string;
  read?: boolean;
  /** Up to three things people can do right here. */
  actions?: NotificationAction[];
  /** What was already done about it. It takes the place of the actions. */
  result?: string;
}

export type NotificationChange =
  | { type: "read" | "unread"; ids: string[] }
  | { type: "act"; id: string; action: string; text?: string }
  /** People pressed Undo after an action. */
  | { type: "take-back"; id: string };

export type NotificationFilter = "all" | "unread";

/** Long enough to see the dots go out before the rows leave. */
const beat = 650;
const undoTime = 10_000;

const contentOf = ({ id, person, title, text, at, href, read, actions, result }: NotificationItem) =>
  JSON.stringify([id, person?.name, person?.src, title, text, +new Date(at), href, Boolean(read), actions?.map((action) => [action.id, action.label, action.result, action.asksForText]), result]);
const isSame = (a: NotificationItem, b: NotificationItem) => a === b || contentOf(a) === contentOf(b);

export function useNotifications(given: NotificationItem[], onChange: (change: NotificationChange) => Promise<unknown>) {
  const [loaded, setLoaded] = useState(given);
  const [items, setItems] = useState(given);
  /** Came in later, or came back with Undo. These rows open instead of just being there. */
  const [fresh, setFresh] = useState<string[]>([]);
  const [filter, setFilterOnly] = useState<NotificationFilter>("all");
  /** Read, but still shown under Unread, because people are busy with it or because it is on its way out. */
  const [held, setHeld] = useState<Record<string, "stays" | "leaves">>({});
  /** The state before an action, for Undo. */
  const [before, setBefore] = useState<Record<string, NotificationItem>>({});
  /** The last thing that Undo at the bottom can bring back. */
  const [last, setLast] = useState<{ ids: string[]; read: boolean }>();
  const [problem, setProblem] = useState("");
  /** The number of the last change of each row, what the server has while changes are on their way, and the line they wait in. */
  const count = useRef(0);
  const latest = useRef<Record<string, number>>({});
  const kept = useRef<Record<string, NotificationItem>>({});
  const line = useRef<Record<string, Promise<unknown>>>({});
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  if (loaded !== given) {
    setLoaded(given);
    // What people did here stays, unless the notification itself is another one now.
    setItems(
      given.map((item) => {
        const old = loaded.find(({ id }) => id === item.id);
        return old && isSame(old, item) ? (items.find(({ id }) => id === item.id) ?? item) : item;
      }),
    );
    setFresh(given.filter(({ id }) => loaded.length > 0 && !loaded.some((one) => one.id === id)).map(({ id }) => id));
  }

  useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);

  function later(run: () => void, time: number) {
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      run();
    }, time);
    timers.current.add(timer);
  }

  const show = (rows: NotificationItem[]) => setItems((all) => all.map((item) => rows.find(({ id }) => id === item.id) ?? item));
  const hold = (ids: string[], how?: "stays" | "leaves") =>
    setHeld((all) => ({ ...Object.fromEntries(Object.entries(all).filter(([id]) => !ids.includes(id))), ...(how && Object.fromEntries(ids.map((id) => [id, how]))) }));

  /** Shows the new rows at once, and saves them. A row saves one change after the other. When that fails, it goes back to what the server has. */
  function save(what: NotificationChange, rows: NotificationItem[]): Promise<boolean> {
    const number = ++count.current;
    const before = rows.map(({ id }) => line.current[id]);
    for (const { id } of rows) {
      latest.current[id] = number;
      kept.current[id] ??= items.find((item) => item.id === id)!;
    }
    show(rows);
    setProblem("");
    const work = Promise.all(before).then(async () => {
      const isLast = ({ id }: NotificationItem) => latest.current[id] === number;
      // An action that did not save needs no taking back.
      const isNews = what.type !== "take-back" || kept.current[what.id] !== rows[0];
      try {
        if (isNews) await onChange(what);
        for (const row of rows) {
          if (isLast(row)) delete kept.current[row.id];
          else kept.current[row.id] = row;
        }
        return true;
      } catch {
        const back = rows.filter(isLast);
        if (back.length) {
          show(back.map(({ id }) => kept.current[id]));
          hold(back.map(({ id }) => id));
          for (const { id } of back) delete kept.current[id];
          setLast(undefined);
          setProblem("That didn’t save. Try again.");
        }
        return false;
      }
    });
    for (const { id } of rows) line.current[id] = work;
    return work;
  }

  function setRead(ids: string[], read: boolean, { undo = true, stays = false } = {}) {
    const rows = items.filter((item) => ids.includes(item.id) && Boolean(item.read) !== read).map((item) => ({ ...item, read }));
    const changed = rows.map(({ id }) => id);
    if (!changed.length) return;
    if (read && filter === "unread") {
      hold(changed, stays ? "stays" : changed.length === 1 ? "leaves" : "stays");
      // Marking everything also lets go of the rows that people were busy with.
      if (!stays) later(() => (changed.length === 1 ? hold(changed) : setHeld({})), changed.length === 1 ? 300 : beat);
    } else hold(changed);
    setLast(undo ? { ids: changed, read } : undefined);
    save({ type: read ? "read" : "unread", ids: changed }, rows);
  }

  function undoRead() {
    if (!last) return;
    setFresh(filter === "unread" ? last.ids : []);
    setRead(last.ids, !last.read, { undo: false });
  }

  /** False when it did not save. */
  function act(item: NotificationItem, { id: action, result }: NotificationAction, text?: string) {
    setLast(undefined);
    if (filter === "unread") hold([item.id], "stays");
    setBefore((all) => ({ ...all, [item.id]: item }));
    return save({ type: "act", id: item.id, action, text }, [{ ...item, read: true, result: text ? `${result}: “${text}”` : result }]);
  }

  function takeBack(id: string) {
    if (before[id]) save({ type: "take-back", id }, [before[id]]);
  }

  return {
    items,
    fresh,
    filter,
    held,
    last,
    problem,
    unread: items.filter(({ read }) => !read),
    shown: filter === "all" ? items : items.filter(({ id, read }) => !read || held[id]),
    canTakeBack: (id: string) => Boolean(before[id]),
    setFilter(next: NotificationFilter) {
      setFilterOnly(next);
      setHeld({});
      setFresh([]);
    },
    setRead,
    undoRead,
    act,
    takeBack,
    /** Called when the time for Undo is over. */
    forget: () => setLast(undefined),
    undoTime,
  };
}

export type Notifications = ReturnType<typeof useNotifications>;
