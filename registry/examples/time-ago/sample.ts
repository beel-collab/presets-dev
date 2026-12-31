import { useSyncExternalStore } from "react";

export const minutes = (count: number) => count * 60_000;

const opened = Date.now();
const never = () => () => {};

/** When the page was opened, so the example is always fresh. Your own dates come from your data, and do not need this. */
export const useOpened = () =>
  useSyncExternalStore(
    never,
    () => opened,
    () => undefined,
  );
