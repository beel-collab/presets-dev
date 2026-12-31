export interface TraceSpan {
  id: string;
  /** The step it belongs to. Without one, it stands at the top. */
  parent?: string;
  name: string;
  /** The part of your system that did it, such as "Search". */
  service: string;
  /** Milliseconds from the start of the request. */
  start: number;
  /** How long it took, in milliseconds. Leave it out when it never came to an end. */
  duration?: number;
  /** What went wrong, in the words of the error. */
  error?: string;
  /** More to know, such as { Status: 500, Query: "select ..." }. */
  details?: Record<string, string | number | boolean>;
}

export interface TraceRow {
  span: TraceSpan;
  level: number;
  end: number;
  /** The time in which it worked itself, and did not wait for a step inside it. */
  own: number;
  /** Where that time is. */
  working: [from: number, to: number][];
  children: TraceRow[];
}

/** The steps as a tree, in the order they started. Steps with a parent that is not there stand at the top. */
export function buildTrace(spans: TraceSpan[]) {
  const total = Math.max(...spans.map(({ start, duration = 0 }) => start + duration), 0);
  const ids = new Set(spans.map(({ id }) => id));
  const inside = new Map<string | undefined, TraceSpan[]>();
  for (const span of spans.toSorted((a, b) => a.start - b.start)) {
    const parent = span.parent !== undefined && span.parent !== span.id && ids.has(span.parent) ? span.parent : undefined;
    inside.set(parent, [...(inside.get(parent) ?? []), span]);
  }

  function toRow(span: TraceSpan, level: number): TraceRow {
    const children = (inside.get(span.id) ?? []).map((child) => toRow(child, level + 1));
    const end = span.duration === undefined ? total : span.start + span.duration;
    const working: TraceRow["working"] = [];
    let from = span.start;
    for (const child of children) {
      if (child.span.start > from) working.push([from, Math.min(child.span.start, end)]);
      from = Math.max(from, child.end);
      if (from >= end) break;
    }
    if (from < end) working.push([from, end]);
    return { span, level, end, own: working.reduce((sum, [a, b]) => sum + b - a, 0), working, children };
  }
  const rows = (inside.get(undefined) ?? []).map((span) => toRow(span, 1));
  return { rows, total };
}

export const flatten = (rows: TraceRow[], isOpen: (row: TraceRow) => boolean = () => true): TraceRow[] => rows.flatMap((row) => [row, ...(isOpen(row) ? flatten(row.children, isOpen) : [])]);

/** The step that broke first, as deep inside as it goes. The ones around it only pass the error on. */
export function findBroken(rows: TraceRow[]): TraceRow | undefined {
  const broken = flatten(rows).filter(({ span }) => span.error !== undefined);
  return broken.find((row) => !flatten(row.children).some(({ span }) => span.error !== undefined));
}

/** The step that worked the longest by itself. */
export const findSlowest = (rows: TraceRow[]): TraceRow | undefined => flatten(rows).reduce<TraceRow | undefined>((most, row) => (!most || row.own > most.own ? row : most), undefined);

/** Round moments for the scale, four or five of them. */
export function getTicks(from: number, to: number) {
  const span = to - from;
  if (!(span > 0)) return [from];
  const size = 10 ** Math.floor(Math.log10(span / 4));
  const step = [1, 2, 2.5, 5, 10].map((times) => times * size).find((one) => span / one <= 5) ?? size * 10;
  const first = Math.ceil(from / step - 1e-9);
  return Array.from({ length: Math.floor(to / step + 1e-9) - first + 1 }, (_, index) => (first + index) * step);
}

/** 340ms, 1.9s or 2m 5s. */
export function writeTime(milliseconds: number, locale: string) {
  const write = (value: number, unit: string, digits: number) => new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "narrow", maximumFractionDigits: digits }).format(value);
  if (milliseconds < 999.5) return write(milliseconds, "millisecond", milliseconds < 10 ? 1 : 0);
  const seconds = milliseconds / 1000;
  if (seconds < 59.95) return write(seconds, "second", seconds < 10 ? 2 : 1);
  const whole = Math.round(seconds);
  return [write(Math.floor(whole / 60), "minute", 0), whole % 60 && write(whole % 60, "second", 0)].filter(Boolean).join(" ");
}
