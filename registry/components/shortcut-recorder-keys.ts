/** The names that Kbd knows, for the names browsers use. */
const names: Record<string, string> = {
  " ": "space", "+": "plus", escape: "esc",
  arrowup: "up", arrowdown: "down", arrowleft: "left", arrowright: "right",
};
/** Signs change with Shift and Option, so these come from the place of the key. */
const signs: Record<string, string> = {
  Comma: ",", Period: ".", Slash: "/", Semicolon: ";", Quote: "'", BracketLeft: "[", BracketRight: "]",
  Backslash: "\\", Backquote: "`", Minus: "-", Equal: "=", Space: "space",
};
const order = ["mod", "meta", "ctrl", "alt", "shift"];

/** What the browser and the system do with these keys. "mod" is Command on a Mac and Ctrl elsewhere. */
const reserved: Record<string, string> = {
  "mod+c": "copy", "mod+x": "cut", "mod+v": "paste", "mod+a": "select everything", "mod+z": "undo", "mod+shift+z": "redo",
  "mod+r": "load the page again", "mod+shift+r": "load the page again", "mod+l": "go to the address", "mod+q": "close the browser",
  "mod+t": "open a tab", "mod+w": "close the tab", "mod+n": "open a window",
  "mod+shift+t": "bring back a tab", "mod+shift+w": "close the window", "mod+shift+n": "open a private window",
  f5: "load the page again", f11: "fill the screen", f12: "open the developer tools", "alt+f4": "close the window",
};

type KeyEvent = Pick<KeyboardEvent, "key" | "code" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">;

/** The held keys Command, Ctrl, Option and Shift, such as "mod+shift". */
export function heldKeys({ metaKey, ctrlKey, altKey, shiftKey }: Pick<KeyEvent, "metaKey" | "ctrlKey" | "altKey" | "shiftKey">) {
  const isMac = /mac|iphone|ipad/i.test(navigator.platform);
  return [isMac ? metaKey && "mod" : ctrlKey && "mod", !isMac && metaKey && "meta", isMac && ctrlKey && "ctrl", altKey && "alt", shiftKey && "shift"].filter(Boolean).join("+");
}

/** The pressed keys in the way that Kbd writes them, such as "mod+shift+k". Without a last key, only the held ones. */
export function shortcutOf(event: KeyEvent) {
  const held = heldKeys(event);
  if (["Meta", "Control", "Alt", "Shift", "AltGraph", "CapsLock", "Dead", "Unidentified"].includes(event.key) && !event.code.startsWith("Key")) return held;
  const place = /^(?:Key|Digit)(.)$/.exec(event.code)?.[1];
  const key = event.key.toLowerCase();
  // Letters come from the layout of the person. The place only counts when Option or another alphabet changed the letter.
  const last = /^[a-z]$/.test(key) ? key : (place?.toLowerCase() ?? signs[event.code] ?? names[key] ?? key);
  return held ? `${held}+${last}` : last;
}

/** Puts the keys in one order, so "shift+mod+K" and "mod+shift+k" are the same. */
function tidy(keys: string) {
  const parts = keys.toLowerCase().split("+");
  return [...order.filter((one) => parts.includes(one)), ...parts.filter((one) => !order.includes(one))].join("+");
}

export const sameKeys = (one: string, other: string) => tidy(one) === tidy(other);

/** Whether this key press is that shortcut. Use it in the keydown listener of your app. */
export const isShortcut = (event: KeyEvent, keys: string) => sameKeys(shortcutOf(event), keys);

/** What the browser does with these keys, such as "copy". */
export const reservedFor = (keys: string) => reserved[tidy(keys)];

/** A letter alone would get in the way of typing. */
export const isEnough = (keys: string) => /^f\d+$|(^|\+)(mod|ctrl|alt)\+/.test(keys);
