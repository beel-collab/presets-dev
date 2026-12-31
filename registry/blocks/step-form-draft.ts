import { useMemo, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
/** For browsers that do not let a page save anything. */
const memory = new Map<string, string>();

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, text: string | null) {
  try {
    if (text === null) localStorage.removeItem(key);
    else localStorage.setItem(key, text);
  } catch {
    if (text === null) memory.delete(key);
    else memory.set(key, text);
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Keeps a half-finished form in the browser, so a reload or a closed tab loses nothing. Null when there is none. */
export function useDraft<Draft>(key: string) {
  const text = useSyncExternalStore(subscribe, () => read(key), () => null);
  const draft = useMemo<Draft | null>(() => {
    try {
      return text ? JSON.parse(text) : null;
    } catch {
      return null;
    }
  }, [text]);
  return [draft, (next: Draft | null) => write(key, next && JSON.stringify(next))] as const;
}
