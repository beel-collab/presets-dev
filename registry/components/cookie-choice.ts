"use client";

import { useSyncExternalStore } from "react";

/** True for each kind of cookie people said yes to. */
export type CookieChoice = Record<string, boolean>;

interface Saved {
  choice: CookieChoice;
  version: string;
  /** When it was made, in milliseconds. */
  at: number;
}

const memory = new Map<string, Saved | undefined>();
const listeners = new Set<() => void>();
/** Which banners people opened again. */
const reopened = new Set<string>();

function tell() {
  for (const listener of listeners) listener();
}

function read(key: string): Saved | undefined {
  if (!memory.has(key)) {
    let saved: Saved | undefined;
    try {
      const text = localStorage.getItem(key);
      if (text) saved = JSON.parse(text);
    } catch {
      // Blocked or broken storage counts as no answer yet.
    }
    memory.set(key, saved);
  }
  return memory.get(key);
}

export function saveCookieChoice(choice: CookieChoice, { storageKey = "cookie-choice", version = "1", remember = true } = {}) {
  const saved: Saved = { choice, version, at: Date.now() };
  memory.set(storageKey, saved);
  reopened.delete(storageKey);
  try {
    if (remember) localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    // It still counts until the page closes.
  }
  tell();
}

/** Opens the banner again, so people can change their mind. Put it behind a link in the footer. */
export function openCookieSettings(storageKey = "cookie-choice") {
  reopened.add(storageKey);
  tell();
}

function subscribe(listener: () => void) {
  function fromOtherTab(event: StorageEvent) {
    if (event.key) memory.delete(event.key);
    else memory.clear();
    listener();
  }
  listeners.add(listener);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", fromOtherTab);
  };
}

/** What people chose. Undefined on the server and until they choose, so load nothing then. */
export function useCookieChoice(storageKey = "cookie-choice") {
  return useSyncExternalStore(
    subscribe,
    () => read(storageKey)?.choice,
    () => undefined,
  );
}

/** For the banner itself: whether it has to ask. */
export function useCookieQuestion(storageKey: string, version: string, days: number): "ask" | "again" | "no" {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (reopened.has(storageKey)) return "again";
      const saved = read(storageKey);
      return saved && saved.version === version && Date.now() - saved.at < days * 86_400_000 ? "no" : "ask";
    },
    // The page from the server has no banner, because the server does not know the answer.
    () => "no",
  );
}
