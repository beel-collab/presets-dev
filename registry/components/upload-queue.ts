export interface UploadOptions {
  /** Stops the upload when people cancel it or leave the page. Give it to fetch. */
  signal: AbortSignal;
  /** Call it with how much is sent, from 0 to 1. */
  onProgress: (share: number) => void;
}

/** Sends one file. Returns what your server calls it, such as an id or a web address without spaces. */
export type Upload = (file: File, options: UploadOptions) => Promise<string>;

export interface UploadItem {
  id: string;
  name: string;
  size: number;
  /** A picture of the file. */
  preview?: string;
  state: "waiting" | "uploading" | "done" | "error";
  /** From 0 to 1. */
  progress: number;
  /** What the upload returned. */
  result?: string;
  error?: string;
  /** Missing when the file was already on the server, or is not allowed. */
  file?: File;
}

export interface UploadRules {
  accept?: string;
  maxSize?: number;
  maxFiles?: number;
  locale: string;
}

export function formatSize(bytes: number, locale: string) {
  const units = ["byte", "kilobyte", "megabyte", "gigabyte"];
  const power = Math.min(Math.floor(Math.log2(Math.max(bytes, 1)) / 10), 3);
  const amount = bytes / 1024 ** power;
  return new Intl.NumberFormat(locale, { style: "unit", unit: units[power], unitDisplay: power ? "short" : "long", maximumFractionDigits: amount < 10 ? 1 : 0 }).format(amount);
}

const splitAccept = (accept: string) => accept.split(",").map((type) => type.trim().toLowerCase()).filter(Boolean);

/** Whether a type such as "image/png" fits the list. Names are not known yet while people drag. */
export function fitsAccept(accept: string | undefined, type: string, name = "") {
  return (
    !accept ||
    splitAccept(accept).some((rule) =>
      rule.startsWith(".") ? name.toLowerCase().endsWith(rule) : rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule,
    )
  );
}

/** Turns "image/*,.pdf" into "Images or PDF". */
export function describeAccept(accept: string, locale: string) {
  const groups: Record<string, string> = { "image/*": "images", "video/*": "videos", "audio/*": "sounds", "text/*": "text files" };
  const names = splitAccept(accept).map((rule) => groups[rule] ?? rule.replace(/^.*[./]/, "").toUpperCase());
  const list = new Intl.ListFormat(locale, { type: "disjunction" }).format(new Set(names));
  return list[0].toUpperCase() + list.slice(1);
}

function findProblem(file: File, { accept, maxSize, locale }: UploadRules) {
  if (!fitsAccept(accept, file.type, file.name)) return `This type cannot be used. Choose ${describeAccept(accept ?? "", locale).replace(/^Images/, "images")}.`;
  if (maxSize && file.size > maxSize) return `Too big. The limit is ${formatSize(maxSize, locale)}.`;
  if (file.size === 0) return "This file is empty, or it is a folder.";
}

const maxAtOnce = 3;
let count = 0;

/** Holds the files, and sends a few at the same time. */
export class UploadQueue {
  items: UploadItem[];
  /** The last thing that happened, for screen readers. */
  message = "";
  private listeners = new Set<() => void>();
  private running = new Map<string, AbortController>();
  private stopped = false;

  constructor(items: UploadItem[]) {
    this.items = items;
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  getItems = () => this.items;

  private set(items: UploadItem[], message = this.message) {
    this.items = items;
    this.message = message;
    this.listeners.forEach((listener) => listener());
  }

  private change(id: string, change: Partial<UploadItem>, message?: string) {
    this.set(this.items.map((item) => (item.id === id ? { ...item, ...change } : item)), message);
  }

  /** Returns the ids of the new files. */
  add(files: File[], rules: UploadRules, upload: Upload) {
    if (rules.maxFiles === 1) {
      this.items.forEach(({ id }) => this.remove(id));
      files = files.slice(0, 1);
    }
    let room = (rules.maxFiles ?? Infinity) - this.items.filter(({ state }) => state !== "error").length;
    const added = files.map((file): UploadItem => {
      const problem = findProblem(file, rules) ?? (room <= 0 ? `There is room for ${rules.maxFiles} files. Remove one first.` : undefined);
      if (!problem) room -= 1;
      return {
        id: `file-${(count += 1)}`,
        name: file.name,
        size: file.size,
        progress: 0,
        ...(problem ? { state: "error", error: problem } : { state: "waiting", file, preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined }),
      };
    });
    const refused = added.filter(({ error }) => error);
    const message = [
      added.length > refused.length && `${added.length - refused.length} added.`,
      ...refused.map(({ name, error }) => `${name}: ${error}`),
    ];
    this.set([...this.items, ...added], message.filter(Boolean).join(" "));
    this.next(upload);
    return added.map(({ id }) => id);
  }

  retry(id: string, upload: Upload) {
    this.change(id, { state: "waiting", error: undefined, progress: 0 });
    this.next(upload);
  }

  remove(id: string) {
    const item = this.items.find((item) => item.id === id);
    if (!item) return;
    this.running.get(id)?.abort();
    if (item.file && item.preview) URL.revokeObjectURL(item.preview);
    this.set(this.items.filter((other) => other !== item), `${item.name} removed.`);
  }

  /** Takes everything out and starts again with these. */
  restart(items: UploadItem[], upload: Upload) {
    this.items.forEach(({ id }) => this.remove(id));
    this.set(items, "");
    this.start(upload);
  }

  /** Sends the files that were there from the beginning. */
  start(upload: Upload) {
    this.stopped = false;
    this.set(
      this.items.map((item) => (item.file?.type.startsWith("image/") && !item.preview ? { ...item, preview: URL.createObjectURL(item.file) } : item)),
    );
    this.next(upload);
  }

  private next(upload: Upload) {
    if (this.stopped) return;
    for (const { id, file, state } of this.items) {
      if (this.running.size >= maxAtOnce) return;
      if (state === "waiting" && file) void this.send(id, file, upload);
    }
  }

  private async send(id: string, file: File, upload: Upload) {
    const controller = new AbortController();
    this.running.set(id, controller);
    this.change(id, { state: "uploading" });
    const { signal } = controller;
    try {
      const result = await upload(file, {
        signal,
        // A late or lower number must not pull the bar back.
        onProgress: (share) => {
          const now = this.items.find((item) => item.id === id);
          if (!signal.aborted && now?.state === "uploading" && share > now.progress) this.change(id, { progress: Math.min(share, 1) });
        },
      });
      if (!signal.aborted) this.change(id, { state: "done", progress: 1, result }, `${file.name} uploaded.`);
    } catch (error) {
      const text = error instanceof Error && error.message ? error.message : "The upload stopped. Try again.";
      if (!signal.aborted) this.change(id, { state: "error", error: text }, `${file.name}: ${text}`);
    }
    if (this.running.get(id) !== controller) return;
    this.running.delete(id);
    this.next(upload);
  }

  /** Stops everything when the piece leaves the page. */
  stop = () => {
    this.stopped = true;
    this.running.forEach((controller) => controller.abort());
    this.running.clear();
    this.items.forEach(({ file, preview }) => file && preview && URL.revokeObjectURL(preview));
    // A file that was on its way goes from the beginning when the piece comes back.
    this.items = this.items.map((item) => (item.file ? { ...item, preview: undefined, ...(item.state === "uploading" && { state: "waiting", progress: 0 }) } : item));
  };
}
