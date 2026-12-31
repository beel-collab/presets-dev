"use client";

import { useEffect, useState } from "react";
import { ShortcutRecorder } from "@/components/presets/shortcut-recorder";
import { isShortcut } from "@/components/presets/shortcut-recorder-keys";

const commands: { name: string; text: string; keys: string | null }[] = [
  { name: "Search", text: "Orders, customers and products", keys: "mod+k" },
  { name: "New order", text: "Opens an empty order", keys: "alt+n" },
  { name: "Print label", text: "For the order that is open", keys: "mod+shift+p" },
  { name: "Mark as ready", text: "The customer gets a message", keys: null },
];

export default function ShortcutRecorderBasic() {
  const [list, setList] = useState(commands);
  const [ran, setRan] = useState("");

  const setKeys = (name: string, keys: string | null, takenFrom?: string) =>
    setList((all) => all.map((one) => (one.name === name ? { ...one, keys } : one.name === takenFrom ? { ...one, keys: null } : one)));

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const command = list.find(({ keys }) => keys && isShortcut(event, keys));
      if (!command) return;
      event.preventDefault();
      setRan(command.name);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [list]);

  return (
    <section aria-label="Shortcuts" className="w-full max-w-xl rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-5">
      <h3 className="text-lg font-semibold tracking-tight">Shortcuts</h3>
      <p role="status" className="mt-0.5 text-sm text-muted-foreground">
        {ran ? `“${ran}” works.` : "Press a box to change it."}
      </p>
      <ul className="mt-4 divide-y">
        {list.map(({ name, text, keys }) => (
          <li key={name} className="grid gap-x-6 gap-y-2 py-3.5 last:pb-0 sm:grid-cols-[1fr_15rem]">
            <div>
              <p className="font-medium">{name}</p>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
            <ShortcutRecorder
              label={name}
              value={keys}
              onValueChange={(next) => setKeys(name, next)}
              taken={Object.fromEntries(list.flatMap((one) => (one.keys && one.name !== name ? [[one.keys, one.name]] : [])))}
              onReplace={(next, takenFrom) => setKeys(name, next, takenFrom)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
