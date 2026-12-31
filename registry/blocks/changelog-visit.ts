import { useEffect, useSyncExternalStore } from "react";

export interface Visit {
  /** The day of the visit, as year-month-day. */
  day: string;
  /** The newest entry at that time. */
  newest: string;
}

const never = () => () => {};
const visits = new Map<string, Visit | null>();

function read(storage: Storage, key: string): Visit | null {
  try {
    const visit = JSON.parse(storage.getItem(key) ?? "null");
    return typeof visit?.day === "string" && typeof visit.newest === "string" ? visit : null;
  } catch {
    return null;
  }
}

/** The visit before this one. It stays the same until the tab is closed, so loading the page again does not lose the line. */
function lastVisit(key: string) {
  if (!visits.has(key)) {
    try {
      visits.set(key, read(sessionStorage, key) ?? read(localStorage, key));
    } catch {
      // The browser blocks storage. Then nothing is marked as new.
      visits.set(key, null);
    }
  }
  return visits.get(key) ?? null;
}

/** Remembers in this browser when people were here, and returns the time before. null on the server and on a first visit. */
export function useLastVisit(key: string, newest: string | undefined, on: boolean) {
  const visit = useSyncExternalStore(
    never,
    () => (on ? lastVisit(key) : null),
    () => null,
  );

  useEffect(() => {
    if (!on || !newest) return;
    const before = lastVisit(key);
    try {
      if (before) sessionStorage.setItem(key, JSON.stringify(before));
      localStorage.setItem(key, JSON.stringify({ day: new Date().toLocaleDateString("sv-SE"), newest } satisfies Visit));
    } catch {
      // Nothing is remembered.
    }
  }, [key, newest, on]);

  return visit;
}
