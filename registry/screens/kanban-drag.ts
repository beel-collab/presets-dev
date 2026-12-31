"use client";

import { type KeyboardEvent, type PointerEvent as ReactPointerEvent, type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cardElement, clamp, clear, type DropPlace, edgePush, type Flight, giveRoom, isOneColumn, isStill, type Lane, placeOf, type Spot, timing, topAt } from "@/components/presets/kanban-lanes";

interface Options {
  /** The element with all columns in it. */
  board: RefObject<HTMLElement | null>;
  /** Called when a card is put down in a new place. */
  onDrop: (id: string, place: DropPlace) => void;
  onLift: (id: string, place: DropPlace) => void;
  /** Called when the arrow keys move a lifted card. */
  onStep: (place: DropPlace) => void;
  onCancel: (id: string) => void;
}

/**
 * Lifts cards and puts them down. While a card is in the air, everything moves directly on the page,
 * because drawing the board again for each step of the finger would be slow.
 */
export function useCardDrag({ board, onDrop, onLift, onStep, onCancel }: Options) {
  const flight = useRef<Flight>(undefined);
  const copy = useRef<HTMLElement>(null);
  const press = useRef<{ id: string; x: number; y: number; pointer: number; timer: number; isTouch: boolean }>(undefined);
  const skipClick = useRef(false);
  /** Where every card was before a change, and who had the focus. */
  const before = useRef<{ places: Map<string, DOMRect>; feet: number[]; moved?: string; focused?: string }>(undefined);
  const [active, setActive] = useState<{ id: string; isLanding: boolean; width: number }>();

  const paint = useCallback(() => {
    const state = flight.current;
    if (!state || !copy.current) return;
    copy.current.style.transform = `translate(${state.x}px, ${state.y}px) rotate(${state.tilt}deg)`;
    copy.current.style.transformOrigin = `${state.grab.x}px ${state.grab.y}px`;
  }, []);

  const showCopy = useCallback(
    (element: HTMLElement | null) => {
      copy.current = element;
      paint();
    },
    [paint],
  );

  /** The cards make room at the new place, and close the hole at the old one. */
  function makeRoom(to: Spot) {
    const state = flight.current;
    if (!state) return;
    state.to = to;
    const step = state.height + state.gap;
    state.lanes.forEach(({ list, cards }, lane) => {
      const isHere = lane === to.lane;
      cards.forEach(({ element }, index) => {
        const shift = (lane === state.from.lane && index >= state.from.index ? -step : 0) + (isHere && index >= to.index ? step : 0);
        const translate = shift ? `0 ${shift}px` : "";
        if (element.style.translate !== translate) element.style.translate = translate;
      });
      giveRoom(list, isHere && lane !== state.from.lane ? step : 0);
      const hole = list.querySelector<HTMLElement>("[data-hole]");
      if (!hole) return;
      hole.style.opacity = isHere ? "1" : "";
      if (isHere) Object.assign(hole.style, { top: `${topAt(to, state)}px`, height: `${state.height}px` });
    });
  }

  function lift(id: string, mode: "pointer" | "keys", pointer = { x: 0, y: 0, id: -1 }) {
    if (flight.current) finish();
    const card = cardElement(board.current, id);
    if (!card || !board.current) return;
    const box = card.getBoundingClientRect();
    const lists = [...board.current.querySelectorAll<HTMLElement>("[data-list]")];
    const gap = parseFloat(getComputedStyle(lists[0]).rowGap) || 0;
    let from: Spot = { lane: 0, index: 0 };
    const lanes = lists.map((list, lane) => {
      const start = list.getBoundingClientRect().top - list.scrollTop;
      let up = 0;
      const cards: Lane["cards"] = [];
      for (const element of list.querySelectorAll<HTMLElement>("[data-card]")) {
        const { top, height } = element.getBoundingClientRect();
        if (element === card) {
          from = { lane, index: cards.length };
          up = height + gap;
        } else cards.push({ id: element.dataset.card ?? "", element, top: top - start - up, height });
      }
      return { id: list.dataset.list ?? "", list, cards, start: parseFloat(getComputedStyle(list).paddingTop) };
    });
    const grab = mode === "pointer" ? { x: pointer.x - box.left, y: pointer.y - box.top } : { x: box.width / 2, y: 0 };
    const state: Flight = {
      ...{ id, mode, lanes, from, to: from, gap, pointer, grab, width: box.width, height: box.height, x: box.left, y: box.top },
      ...{ speedX: 0, speedY: 0, tilt: 0, time: performance.now(), frame: 0 },
    };
    flight.current = state;
    // Snapping would fight with the edges.
    board.current.style.scrollSnapType = "none";
    makeRoom(from);
    setActive({ id, isLanding: false, width: box.width });
    state.frame = requestAnimationFrame(tick);
    onLift(id, placeOf(from, state));
  }

  /** The corner of the place it should go to, on the screen. */
  function goal(state: Flight) {
    if (state.mode === "landing") {
      const box = cardElement(board.current, state.id)?.getBoundingClientRect();
      return box && { x: box.left, y: box.top };
    }
    const { list } = state.lanes[state.to.lane];
    const box = list.getBoundingClientRect();
    return { x: box.left + parseFloat(getComputedStyle(list).paddingLeft), y: box.top - list.scrollTop + topAt(state.to, state) };
  }

  function tick(now: number) {
    const state = flight.current;
    if (!state || !board.current) return;
    const time = clamp((now - state.time) / 1000, 0.001, 0.034);
    state.time = now;
    const last = { x: state.x, y: state.y };

    if (state.mode === "pointer") {
      state.x = state.pointer.x - state.grab.x;
      state.y = state.pointer.y - state.grab.y;
      state.speedX += ((state.x - last.x) / time - state.speedX) * 0.3;
      state.speedY += ((state.y - last.y) / time - state.speedY) * 0.3;
      scrollAtEdges(state, now);
      const to = findSpot(state);
      if (to.lane !== state.to.lane || to.index !== state.to.index) makeRoom(to);
    } else {
      const aim = goal(state);
      if (!aim) return finish();
      // A spring. It starts with the speed of the finger. Small steps keep it calm on slow screens.
      const [stiffness, damping] = [420, 38];
      for (let step = 0; step < 4; step++) {
        const part = time / 4;
        state.speedX += ((aim.x - state.x) * stiffness - state.speedX * damping) * part;
        state.speedY += ((aim.y - state.y) * stiffness - state.speedY * damping) * part;
        state.x += state.speedX * part;
        state.y += state.speedY * part;
      }
      const isNear = Math.hypot(aim.x - state.x, aim.y - state.y) < 0.5 && Math.hypot(state.speedX, state.speedY) < 20;
      if (isNear || isStill()) Object.assign(state, { x: aim.x, y: aim.y, speedX: 0, speedY: 0 });
      if (state.mode === "landing" && (isNear || isStill()) && Math.abs(state.tilt) < 0.1) return finish();
    }
    // The card hangs from the finger, so it swings a little to the side it comes from.
    const swing = isStill() ? 0 : clamp(state.speedX * 0.004, -5, 5);
    state.tilt += (swing - state.tilt) * Math.min(time * 14, 1);
    paint();
    state.frame = requestAnimationFrame(tick);
  }

  function findSpot(state: Flight): Spot {
    const view = board.current;
    if (!view) return state.to;
    const box = view.getBoundingClientRect();
    const x = isOneColumn(view) ? box.left + box.width / 2 : state.pointer.x;
    let lane = 0;
    let nearest = Infinity;
    state.lanes.forEach(({ list }, index) => {
      const { left, right } = list.getBoundingClientRect();
      const distance = Math.max(left - x, x - right, 0);
      if (distance < nearest) [nearest, lane] = [distance, index];
    });
    const { list, cards } = state.lanes[lane];
    const top = state.y - list.getBoundingClientRect().top + list.scrollTop;
    let index = 0;
    // The place whose top is closest to the top of the card.
    for (let next = 1; next <= cards.length; next++) {
      if (Math.abs(topAt({ lane, index: next }, state) - top) < Math.abs(topAt({ lane, index }, state) - top)) index = next;
    }
    return { lane, index };
  }

  function scrollAtEdges(state: Flight, now: number) {
    const view = board.current;
    if (!view) return;
    const { x, y } = state.pointer;
    const list = state.lanes[state.to.lane].list;
    const box = view.getBoundingClientRect();
    const area = list.getBoundingClientRect();
    const down = edgePush(y, area.top, area.bottom, 56);
    if (down) list.scrollTop += down;
    if (!isOneColumn(view)) {
      const side = edgePush(x, box.left, box.right, 72);
      if (side) view.scrollLeft += side;
      return;
    }
    // One column at a time: wait at the edge of the screen, or on the name of a column, to go there.
    const over = [...document.querySelectorAll<HTMLElement>("[data-column-tab]")].findIndex((tab) => {
      const { left, right, top, bottom } = tab.getBoundingClientRect();
      return x > left && x < right && y > top && y < bottom;
    });
    const side = x > box.right - 28 ? 1 : x < box.left + 28 ? -1 : 0;
    const lane = over >= 0 ? over : side ? state.to.lane + side : -1;
    if (!state.lanes[lane] || lane === state.to.lane) state.waiting = undefined;
    else if (state.waiting?.lane !== lane) state.waiting = { lane, since: now };
    else if (now - state.waiting.since > (over >= 0 ? 200 : 380)) {
      state.waiting = { lane, since: now + 500 };
      showLane(lane);
    }
  }

  function showLane(lane: number) {
    board.current?.children[lane]?.scrollIntoView({ inline: "center", block: "nearest", behavior: isStill() ? "instant" : "smooth" });
  }

  function putDown(isKept: boolean) {
    const state = flight.current;
    if (!state || state.mode === "landing") return;
    const { id, from, to, mode } = state;
    // Resting before letting go means no throw.
    if (mode === "pointer" && performance.now() - state.time > 80) Object.assign(state, { speedX: 0, speedY: 0 });
    state.mode = "landing";
    setActive({ id, isLanding: true, width: state.width });
    if (isKept && (from.lane !== to.lane || from.index !== to.index)) {
      remember(id, true);
      onDrop(id, placeOf(to, state));
    } else {
      clear(state);
      onCancel(id);
    }
  }

  function finish() {
    const state = flight.current;
    if (!state) return;
    cancelAnimationFrame(state.frame);
    flight.current = undefined;
    clear(state);
    setActive(undefined);
    const view = board.current;
    if (!view) return;
    // Snapping back on would jump when the column is not in place yet.
    if (isOneColumn(view)) showLane(Math.round(view.scrollLeft / view.clientWidth));
    setTimeout(() => !flight.current && view.style.removeProperty("scroll-snap-type"), 400);
  }

  /** Sends a card that a menu, a key or undo moved to its new place, just like from a hand. */
  function fly(id: string, from: DOMRect, { width, height }: DOMRect) {
    const spot = { lane: 0, index: 0 };
    flight.current = {
      ...{ id, mode: "landing", lanes: [], from: spot, to: spot, gap: 0, width, height, x: from.left, y: from.top },
      ...{ pointer: { x: 0, y: 0, id: -1 }, grab: { x: width / 2, y: 0 }, speedX: 0, speedY: 0, tilt: 0, time: performance.now() },
      frame: requestAnimationFrame(tick),
    };
    setActive({ id, isLanding: true, width });
  }

  /** Call it right before the tasks change. The cards then glide from where they were. */
  function remember(moved?: string, hasFocus = false) {
    const all = board.current?.querySelectorAll<HTMLElement>("[data-card]") ?? [];
    before.current = {
      moved,
      focused: hasFocus ? moved : document.activeElement?.closest<HTMLElement>("[data-card]")?.dataset.card,
      feet: [...(board.current?.querySelectorAll("[data-foot]") ?? [])].map((foot) => foot.getBoundingClientRect().top),
      places: new Map([...all].map((card) => [card.dataset.card ?? "", card.getBoundingClientRect()])),
    };
  }

  useLayoutEffect(() => {
    const old = before.current;
    before.current = undefined;
    if (!old || !board.current) return;
    if (flight.current) {
      for (const { cards } of flight.current.lanes) for (const { element } of cards) element.style.transition = "none";
      clear(flight.current);
    }
    const quiet = isStill();
    for (const [index, foot] of board.current.querySelectorAll("[data-foot]").entries()) {
      const moved = old.feet[index] - foot.getBoundingClientRect().top;
      for (const animation of foot.getAnimations()) animation.cancel();
      if (moved && !quiet) foot.animate({ transform: [`translateY(${moved}px)`, "none"] }, timing);
    }
    for (const card of board.current.querySelectorAll<HTMLElement>("[data-card]")) {
      const id = card.dataset.card ?? "";
      const from = old.places.get(id);
      const to = card.getBoundingClientRect();
      if (id === old.moved) {
        const hasMoved = from && (from.left !== to.left || from.top !== to.top);
        if (hasMoved && !flight.current && !quiet) fly(id, from, to);
      } else if (from && !quiet && (from.top !== to.top || from.left !== to.left)) {
        card.animate({ transform: [`translate(${from.left - to.left}px, ${from.top - to.top}px)`, "none"] }, timing);
      }
      if (!from && !quiet) card.animate({ opacity: [0, 1], scale: [0.96, 1] }, { ...timing, duration: 200 });
      card.style.transition = "";
      // A card that changed its column is a new element, and the old one took the focus with it.
      if (id === old.focused && !card.contains(document.activeElement)) card.querySelector<HTMLElement>("[data-open]")?.focus({ preventScroll: true });
    }
  });

  // The listeners are on the window, because the card can move to another place in the page while the finger is down.
  const handlers = useRef<{ move: (event: PointerEvent) => void; up: (event: PointerEvent) => void; cancel: () => void }>(undefined);
  useEffect(() => {
    handlers.current = {
      move(event) {
        const start = press.current;
        if (flight.current?.mode === "pointer" && event.pointerId === flight.current.pointer.id) {
          Object.assign(flight.current.pointer, { x: event.clientX, y: event.clientY });
        } else if (start?.pointer === event.pointerId && Math.hypot(event.clientX - start.x, event.clientY - start.y) > (start.isTouch ? 8 : 4)) {
          clearTimeout(start.timer);
          press.current = undefined;
          // A finger that moves at once wants to scroll.
          if (start.isTouch) return;
          lift(start.id, "pointer", { x: start.x, y: start.y, id: start.pointer });
          handlers.current?.move(event);
        }
      },
      up(event) {
        clearTimeout(press.current?.timer);
        press.current = undefined;
        if (flight.current?.mode !== "pointer" || flight.current.pointer.id !== event.pointerId) return;
        skipClick.current = true;
        // The browser may send a click right after this. It must not open the card.
        setTimeout(() => (skipClick.current = false), 80);
        putDown(event.type === "pointerup");
      },
      cancel() {
        if (flight.current?.mode === "pointer") putDown(false);
      },
    };
  });
  useEffect(() => {
    const move = (event: PointerEvent) => handlers.current?.move(event);
    const up = (event: PointerEvent) => handlers.current?.up(event);
    // While a card is up, the page must not scroll with the finger.
    const hold = (event: TouchEvent) => flight.current?.mode === "pointer" && event.preventDefault();
    // Safari does not focus a button on a click, so Esc is caught for the whole page.
    const escape = (event: globalThis.KeyboardEvent) => event.key === "Escape" && handlers.current?.cancel();
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    addEventListener("touchmove", hold, { passive: false });
    addEventListener("keydown", escape);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      removeEventListener("touchmove", hold);
      removeEventListener("keydown", escape);
      clearTimeout(press.current?.timer);
      cancelAnimationFrame(flight.current?.frame ?? 0);
    };
  }, []);

  function onPointerDown(event: ReactPointerEvent<HTMLElement>, id: string) {
    if (event.button !== 0 || flight.current?.mode === "pointer" || press.current) return;
    if ((event.target as HTMLElement).closest("[data-no-drag]")) return;
    const { clientX: x, clientY: y, pointerId: pointer } = event;
    const isTouch = event.pointerType === "touch";
    const timer = isTouch
      ? window.setTimeout(() => {
          press.current = undefined;
          navigator.vibrate?.(8);
          lift(id, "pointer", { x, y, id: pointer });
        }, 240)
      : 0;
    press.current = { id, x, y, pointer, timer, isTouch };
  }

  /** For the button that opens the card. Returns true when it used the key. */
  function onLiftedKey(event: KeyboardEvent, id: string) {
    const state = flight.current;
    if (state?.mode !== "keys") {
      if (event.key !== " ") return false;
      event.preventDefault();
      if (!event.repeat) lift(id, "keys");
      return true;
    }
    const { lanes, to } = state;
    if (event.key === " " || event.key === "Enter") putDown(true);
    else if (event.key === "Escape") putDown(false);
    else if (event.key === "Tab") return false;
    else {
      const at = (lane: number, index: number) => ({ lane, index: clamp(index, 0, lanes[lane].cards.length) });
      const side = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      let next = { ArrowUp: at(to.lane, to.index - 1), ArrowDown: at(to.lane, to.index + 1), Home: at(to.lane, 0), End: at(to.lane, Infinity) }[event.key];
      if (side && lanes[to.lane + side]) next = at(to.lane + side, to.index);
      if (next) {
        makeRoom(next);
        const { list } = lanes[next.lane];
        list.closest("[data-column]")?.scrollIntoView({ inline: "nearest", block: "nearest" });
        const above = topAt(next, state) - 8 - list.scrollTop;
        const below = above + state.height + 16 - list.clientHeight;
        if (above < 0 || below > 0) list.scrollTop += above < 0 ? above : below;
        onStep(placeOf(next, state));
      }
    }
    event.preventDefault();
    return true;
  }

  return {
    /** The card that is in the air, or on its way down. */
    active,
    /** For the copy of the card that flies. */
    showCopy,
    remember,
    onPointerDown,
    onLiftedKey,
    /** Leaving a card that was lifted with the keyboard puts it down. */
    onBlur: () => flight.current?.mode === "keys" && putDown(true),
    /** True right after a drag, when the browser sends a click that nobody meant. */
    isAfterDrag: () => skipClick.current,
  };
}
