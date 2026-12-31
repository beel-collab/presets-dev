export interface Spot {
  lane: number;
  index: number;
}

/** A column while a card is in the air. The places are the ones without that card, from the top of the list. */
export interface Lane {
  id: string;
  list: HTMLElement;
  /** Where the first card goes. */
  start: number;
  cards: { id: string; element: HTMLElement; top: number; height: number }[];
}

export interface Flight {
  id: string;
  mode: "pointer" | "keys" | "landing";
  width: number;
  height: number;
  gap: number;
  lanes: Lane[];
  from: Spot;
  to: Spot;
  /** Where the card is on the screen, how fast it goes, and how much it swings. */
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  tilt: number;
  pointer: { x: number; y: number; id: number };
  grab: { x: number; y: number };
  time: number;
  frame: number;
  /** When the finger got to an edge, or to the name of a column. */
  waiting?: { lane: number; since: number };
}

export interface DropPlace {
  column: string;
  above?: string;
  below?: string;
  /** Counted from 1. */
  position: number;
  total: number;
}

export const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const clamp = (value: number, least: number, most: number) => Math.min(Math.max(value, least), most);
export const cardElement = (board: HTMLElement | null, id: string) => board?.querySelector<HTMLElement>(`[data-card="${CSS.escape(id)}"]`);
/** On phones the board shows one column at a time. */
export const isOneColumn = (board: HTMLElement) => (board.firstElementChild?.clientWidth ?? 0) > board.clientWidth * 0.7;

export const timing = { duration: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };

/** Makes a list longer while a card from another column is over it. What is below the list glides down. */
export function giveRoom(list: HTMLElement, room: number) {
  const padding = room ? `${room + 4}px` : "";
  if (list.style.paddingBottom === padding) return;
  const foot = list.parentElement?.querySelector("[data-foot]");
  const top = foot?.getBoundingClientRect().top ?? 0;
  list.style.paddingBottom = padding;
  const moved = top - (foot?.getBoundingClientRect().top ?? 0);
  if (moved && !isStill()) foot?.animate({ transform: [`translateY(${moved}px)`, "none"] }, timing);
}

export function topAt({ lane, index }: Spot, state: Flight) {
  const { cards } = state.lanes[lane];
  const last = cards.at(-1);
  return cards[index]?.top ?? (last ? last.top + last.height + state.gap : state.lanes[lane].start);
}

export function placeOf({ lane, index }: Spot, state: Flight): DropPlace {
  const { id, cards } = state.lanes[lane];
  return { column: id, above: cards[index - 1]?.id, below: cards[index]?.id, position: index + 1, total: cards.length + 1 };
}

/** The cards go back to where the page puts them. */
export function clear({ lanes }: Flight) {
  for (const { list, cards } of lanes) {
    giveRoom(list, 0);
    for (const { element } of cards) element.style.translate = "";
    list.querySelector<HTMLElement>("[data-hole]")?.style.removeProperty("opacity");
  }
}

/** How far to scroll in one frame when a finger is near an edge. The closer to the edge, the faster. */
export function edgePush(at: number, start: number, end: number, zone: number) {
  const into = at > end - zone ? at - (end - zone) : Math.min(at - (start + zone), 0);
  return into && Math.sign(into) * Math.ceil(Math.min(Math.abs(into) / zone, 1) ** 2 * 16);
}
