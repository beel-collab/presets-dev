import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { hashId } from "@/components/presets/hash-pages";

// Replace with the languages of your own samples. The first one shows until people choose.
export const languages = [
  { id: "js", name: "JavaScript", file: "JavaScript", lang: "js" },
  { id: "python", name: "Python", file: "Python", lang: "python" },
  { id: "curl", name: "curl", file: "Terminal", lang: "bash" },
] as const;

export type Language = (typeof languages)[number]["id"];

/** Shows the code of the chosen language. It is CSS, so the switch also works without JavaScript. */
export const languageCss = `[data-language] { display: none; }
${languages.map(({ id }) => `[data-sample]:has(input[value="${id}"]:checked) [data-language="${id}"] { display: block; }`).join("\n")}`;

const key = "docs-language";
const listeners = new Set<() => void>();
// Used when the browser does not let us save.
let chosen: string | null = null;

function read(): Language {
  let saved = chosen;
  try {
    saved = localStorage.getItem(key) ?? chosen;
  } catch {}
  return languages.find(({ id }) => id === saved)?.id ?? languages[0].id;
}

function listen(update: () => void) {
  listeners.add(update);
  // Another tab changed it.
  addEventListener("storage", update);
  return () => {
    listeners.delete(update);
    removeEventListener("storage", update);
  };
}

/** The language of all samples. The browser remembers it. */
export function useLanguage() {
  return useSyncExternalStore(listen, read, () => languages[0].id);
}

export function setLanguage(language: Language) {
  chosen = language;
  try {
    localStorage.setItem(key, language);
  } catch {}
  listeners.forEach((update) => update());
}

/** The page arrives in the first language. When the remembered one takes its place, the heading in the address stays where it was. */
export function useHeldHeading() {
  const language = useLanguage();
  const before = useRef<number | undefined>(undefined);
  useLayoutEffect(() => {
    const id = hashId();
    const top = id ? document.getElementById(id)?.getBoundingClientRect().top : undefined;
    if (language !== read()) {
      before.current = top;
    } else if (top !== undefined && before.current !== undefined) {
      scrollBy({ top: top - before.current, behavior: "instant" });
      before.current = undefined;
    }
  }, [language]);
}
