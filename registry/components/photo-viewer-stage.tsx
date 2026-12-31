"use client";

import { type MouseEvent, type PointerEvent, type Ref, useEffect, useEffectEvent, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { clamp, glide, limits, prefersLessMotion, resist, type View, whole, zoomAt } from "@/components/presets/photo-viewer-motion";
import { type Photo, Picture } from "@/components/presets/photo-viewer-picture";

export interface StageHandle {
  toggleZoom: () => void;
  zoomBy: (factor: number) => void;
  move: (x: number, y: number) => void;
}

interface StageProps {
  ref: Ref<StageHandle>;
  photos: Photo[];
  index: number;
  open: boolean;
  /** The small picture on the page, when it can be seen. */
  findSmall: (index: number) => HTMLElement | undefined;
  onZoomed: (zoomed: boolean) => void;
  onStep: (by: number) => void;
  onClose: () => void;
}

interface Gesture {
  kind: "press" | "slide" | "pull" | "move" | "pinch";
  x: number;
  y: number;
  /** How far apart two fingers are. */
  spread: number;
  view: View;
  track: number;
  moves: { x: number; y: number; time: number }[];
}

const gap = 32;
const pressZoom = 2.5;
const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

export function Stage({ ref, photos, index, open, findSmall, onZoomed, onStep, onClose }: StageProps) {
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const view = useRef<View>(whole);
  /** How far the row of pictures is from its place. */
  const track = useRef(0);
  /** Where a movement is going, so fast presses add up. */
  const goal = useRef<View>(undefined);
  const stop = useRef(() => {});
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<Gesture>(undefined);
  const thrown = useRef(0);
  const wasDragged = useRef(false);
  const lastPress = useRef({ x: 0, y: 0, time: 0 });
  const shownIndex = useRef(index);
  const hidden = useRef<HTMLElement>(undefined);

  const picture = () => root.current!.querySelector<HTMLElement>("[data-current] [data-photo]")!;

  function measure() {
    const element = picture();
    const place = element.parentElement!;
    const screen = { width: root.current!.clientWidth, height: root.current!.clientHeight };
    const natural = element.querySelector("img")?.naturalWidth ?? 0;
    return {
      size: { width: element.offsetWidth, height: element.offsetHeight },
      screen,
      middle: { x: place.offsetLeft + place.offsetWidth / 2, y: place.offsetTop + place.offsetHeight / 2 },
      most: clamp(natural / element.offsetWidth, 3, 8),
    };
  }

  function paint() {
    const { x, y, scale } = view.current;
    picture().style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    row.current!.style.transform = `translateX(${track.current}px)`;
    const pulled = scale <= 1 ? clamp(y / (root.current!.clientHeight * 0.6), 0, 1) : 0;
    const popup = root.current!.parentElement!;
    popup.style.setProperty("--pulled", `${pulled}`);
    popup.toggleAttribute("data-pulled", pulled > 0);
  }

  function goTo(next: View, speed: View = { x: 0, y: 0, scale: 0 }, trackSpeed = 0) {
    stop.current();
    goal.current = next;
    onZoomed(next.scale > 1.01);
    const now = view.current;
    stop.current = glide(
      [now.x, now.y, now.scale, track.current],
      [next.x, next.y, next.scale, 0],
      [speed.x, speed.y, speed.scale, trackSpeed],
      ([x, y, scale, left]) => {
        view.current = { x, y, scale };
        track.current = left;
        paint();
      },
      () => {
        goal.current = undefined;
      },
    );
  }

  /** The nearest place where the picture fills the screen. */
  function keepIn(next: View): View {
    if (next.scale <= 1.01) return whole;
    const { size, screen, middle } = measure();
    const room = limits(next.scale, size, screen, middle);
    return { scale: next.scale, x: clamp(next.x, room.x[0], room.x[1]), y: clamp(next.y, room.y[0], room.y[1]) };
  }

  function fromMiddle(point: { x: number; y: number }) {
    const { middle } = measure();
    return { x: point.x - middle.x, y: point.y - middle.y };
  }

  const canZoom = () => picture().hasAttribute("data-ready");
  function toggleZoom(at = { x: 0, y: 0 }) {
    if (!canZoom()) return;
    const now = goal.current ?? view.current;
    goTo(now.scale > 1.01 ? whole : keepIn(zoomAt(now, pressZoom, at)));
  }
  function zoomBy(factor: number, at = { x: 0, y: 0 }) {
    if (!canZoom()) return;
    const now = goal.current ?? view.current;
    goTo(keepIn(zoomAt(now, clamp(now.scale * factor, 1, measure().most), at)));
  }

  useImperativeHandle(ref, () => ({
    toggleZoom: () => toggleZoom(),
    zoomBy: (factor) => zoomBy(factor),
    move: (x, y) => {
      const now = goal.current ?? view.current;
      goTo(keepIn({ ...now, x: now.x + x, y: now.y + y }));
    },
  }));

  /** The small picture is away while the large one is out. */
  function takeOut(small?: HTMLElement) {
    if (hidden.current) hidden.current.style.visibility = "";
    hidden.current = small;
    if (small) small.style.visibility = "hidden";
  }

  /** How the large picture has to sit to cover the small one, with the same cut and the same corners. */
  function placeOn(small: HTMLElement) {
    const at = small.getBoundingClientRect();
    const { size, middle } = measure();
    const style = getComputedStyle(small);
    const fits = style.objectFit === "contain" ? Math.min : Math.max;
    const scale = fits(at.width / size.width, at.height / size.height);
    const corner = [small, small.closest<HTMLElement>("[data-slot=photo-viewer-trigger]")].map((one) => {
      const radius = one ? getComputedStyle(one).borderTopLeftRadius : "0";
      return radius.endsWith("%") ? (at.width * parseFloat(radius)) / 100 : parseFloat(radius);
    });
    const cut = (length: number, small: number) => Math.max((length - small / scale) / 2, 0);
    return {
      transform: `translate(${at.left + at.width / 2 - middle.x}px, ${at.top + at.height / 2 - middle.y}px) scale(${scale})`,
      clipPath: `inset(${cut(size.height, at.height)}px ${cut(size.width, at.width)}px round ${Math.max(...corner) / scale}px)`,
    };
  }

  const comeOrGo = useEffectEvent((isOpen: boolean) => {
    const element = picture();
    const small = findSmall(index);
    if (isOpen) takeOut(small);
    if (prefersLessMotion()) return;
    const away = small ? placeOn(small) : { transform: `${isOpen ? "" : element.style.transform} scale(0.94)`, clipPath: "inset(0px round 0px)", opacity: 0 };
    if (isOpen) {
      element.animate([away, { transform: "none", clipPath: "inset(0px round 0px)", opacity: 1 }], { duration: 340, easing: ease });
      return;
    }
    stop.current();
    // It may still be on its way in, so it leaves from where it is.
    const { transform, clipPath, opacity } = getComputedStyle(element);
    element.getAnimations().forEach((animation) => animation.cancel());
    element.animate([{ transform, clipPath: clipPath === "none" ? "inset(0px round 0px)" : clipPath, opacity }, away], { duration: 280, easing: ease, fill: "forwards" });
  });
  useLayoutEffect(() => comeOrGo(open), [open]);

  const showNext = useEffectEvent(() => {
    const by = index - shownIndex.current;
    if (!by) return;
    shownIndex.current = index;
    // The one that leaves goes back to its whole size on the way out.
    for (const old of root.current!.querySelectorAll<HTMLElement>("[data-photo]")) {
      if (old.style.transform && !prefersLessMotion()) old.animate([{ transform: old.style.transform }, { transform: "none" }], { duration: 280, easing: ease });
      old.style.transform = "";
    }
    const width = root.current!.clientWidth + gap;
    track.current = clamp(track.current + by * width, -width, width);
    view.current = whole;
    paint();
    goTo(whole, undefined, thrown.current);
    thrown.current = 0;
    takeOut(findSmall(index));
  });
  useLayoutEffect(() => showNext(), [index]);

  const wheel = useEffectEvent((event: WheelEvent) => {
    event.preventDefault();
    if (gesture.current || !canZoom()) return;
    const unit = event.deltaMode === 1 ? 16 : 1;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      if (view.current.scale <= 1.01) return;
      view.current = keepIn({ ...view.current, x: view.current.x - event.deltaX * unit });
      return paint();
    }
    // Two fingers on a trackpad arrive as small steps with ctrl.
    zoomBy(Math.exp(-event.deltaY * unit * (event.ctrlKey ? 0.012 : 0.0022)), fromMiddle({ x: event.clientX, y: event.clientY }));
  });
  /** Two fingers on a trackpad in Safari. */
  const pinchStart = useRef(1);
  const safariPinch = useEffectEvent((event: Event) => {
    event.preventDefault();
    if (gesture.current || !canZoom()) return;
    const { scale, clientX, clientY } = event as Event & { scale: number; clientX: number; clientY: number };
    if (event.type === "gesturestart") pinchStart.current = view.current.scale;
    else zoomBy((pinchStart.current * scale) / (goal.current ?? view.current).scale, fromMiddle({ x: clientX, y: clientY }));
  });
  const turned = useEffectEvent(() => goTo(whole));

  useEffect(() => {
    const element = root.current!;
    const onWheel = (event: WheelEvent) => wheel(event);
    const onPinch = (event: Event) => safariPinch(event);
    const onTurn = () => turned();
    // React listens to the wheel in a way that cannot stop the page from zooming.
    element.addEventListener("wheel", onWheel, { passive: false });
    element.addEventListener("gesturestart", onPinch);
    element.addEventListener("gesturechange", onPinch);
    addEventListener("resize", onTurn);
    return () => {
      element.removeEventListener("wheel", onWheel);
      element.removeEventListener("gesturestart", onPinch);
      element.removeEventListener("gesturechange", onPinch);
      removeEventListener("resize", onTurn);
      stop.current();
      if (hidden.current) hidden.current.style.visibility = "";
    };
  }, []);

  /** Starts to follow the fingers from where the picture is now. */
  function hold(kind: Gesture["kind"]) {
    const [one, two = one] = fingers.current.values();
    gesture.current = {
      kind,
      x: (one.x + two.x) / 2,
      y: (one.y + two.y) / 2,
      spread: Math.hypot(one.x - two.x, one.y - two.y),
      view: view.current,
      track: track.current,
      moves: [],
    };
  }

  function press(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !open || fingers.current.size === 2) return;
    if (!fingers.current.size) wasDragged.current = false;
    stop.current();
    goal.current = undefined;
    picture().getAnimations().forEach((animation) => animation.finish());
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (fingers.current.size === 2 && canZoom()) {
      wasDragged.current = true;
      for (const id of fingers.current.keys()) event.currentTarget.setPointerCapture(id);
      hold("pinch");
    } else if (fingers.current.size === 1) hold("press");
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    if (!gesture.current || !fingers.current.has(event.pointerId)) return;
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const [one, two = one] = fingers.current.values();
    const now = { x: (one.x + two.x) / 2, y: (one.y + two.y) / 2 };
    let [byX, byY] = [now.x - gesture.current.x, now.y - gesture.current.y];

    if (gesture.current.kind === "press") {
      const far = Math.hypot(byX, byY);
      if (far < 7) return;
      wasDragged.current = true;
      // Only from here on, so a press still knows what is under it.
      event.currentTarget.setPointerCapture(event.pointerId);
      hold(view.current.scale > 1.01 ? "move" : Math.abs(byX) > Math.abs(byY) ? "slide" : "pull");
      // The first few pixels do not count, so the picture does not jump.
      [byX, byY] = [byX * (1 - 7 / far), byY * (1 - 7 / far)];
      gesture.current.x = now.x - byX;
      gesture.current.y = now.y - byY;
    }
    const { kind, view: start, moves } = gesture.current;
    gesture.current.moves = [...moves.filter(({ time }) => event.timeStamp - time < 80), { ...now, time: event.timeStamp }];
    const { size, screen, middle, most } = measure();

    if (kind === "slide") {
      const left = gesture.current.track + byX;
      track.current = resist(left, index === photos.length - 1 ? 0 : -Infinity, index === 0 ? 0 : Infinity, screen.width);
    } else if (kind === "pull") {
      view.current = { x: byX, y: resist(byY, 0, Infinity, screen.height), scale: 1 - clamp(byY / screen.height, 0, 1) * 0.4 };
    } else if (kind === "move") {
      const room = limits(start.scale, size, screen, middle);
      view.current = { ...start, x: resist(start.x + byX, ...(room.x as [number, number]), screen.width), y: resist(start.y + byY, ...(room.y as [number, number]), screen.height) };
    } else {
      const wanted = (start.scale * Math.hypot(one.x - two.x, one.y - two.y)) / Math.max(gesture.current.spread, 1);
      const scale = wanted < 1 ? 1 - (1 - wanted) * 0.4 : wanted > most ? most + (wanted - most) * 0.25 : wanted;
      const next = zoomAt(start, scale, { x: gesture.current.x - middle.x, y: gesture.current.y - middle.y });
      view.current = { scale, x: next.x + byX, y: next.y + byY };
      onZoomed(scale > 1.01);
    }
    paint();
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (!fingers.current.delete(event.pointerId) || !gesture.current) return;
    const { kind, moves } = gesture.current;
    if (fingers.current.size) {
      // One of two fingers is up. The other one goes on moving the picture.
      if (view.current.scale > 1.01) hold("move");
      else {
        gesture.current = undefined;
        fingers.current.clear();
        goTo(whole);
      }
      return;
    }
    gesture.current = undefined;
    const [first, last] = [moves[0], moves[moves.length - 1]];
    const isQuick = event.type === "pointerup" && moves.length > 1 && event.timeStamp - last.time < 60;
    const time = isQuick ? Math.max(last.time - first.time, 8) : 1;
    const speed = { x: isQuick ? (last.x - first.x) / time : 0, y: isQuick ? (last.y - first.y) / time : 0, scale: 0 };

    if (kind === "slide") {
      const by = -Math.sign(track.current);
      const isFar = Math.abs(track.current + speed.x * 180) > Math.min(root.current!.clientWidth * 0.35, 220) && speed.x * track.current >= -0.05;
      if (isFar && by && photos[index + by]) {
        thrown.current = speed.x;
        onStep(by);
      } else goTo(whole, undefined, speed.x);
    } else if (kind === "pull") {
      if (view.current.y + speed.y * 150 > 130) onClose();
      else goTo(whole, speed);
    } else if (kind === "move") {
      const now = view.current;
      goTo(keepIn({ ...now, x: now.x + speed.x * 200, y: now.y + speed.y * 200 }), speed);
    } else if (kind === "pinch") {
      goTo(keepIn(view.current));
    } else if (track.current || view.current !== whole) {
      goTo(keepIn(view.current));
    }
  }

  function click(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as Element;
    if (wasDragged.current || !open || target.closest("button")) return;
    if (!target.closest("[data-photo]")) return view.current.scale > 1.01 ? undefined : onClose();
    const { clientX: x, clientY: y, timeStamp: time } = event;
    const before = lastPress.current;
    const isSecond = time - before.time < 350 && Math.hypot(x - before.x, y - before.y) < 32;
    lastPress.current = { x, y, time: isSecond ? 0 : time };
    if (isSecond) toggleZoom(fromMiddle({ x, y }));
  }

  return (
    <div
      ref={root}
      data-slot="photo-viewer-stage"
      onPointerDown={press}
      onPointerMove={follow}
      onPointerUp={release}
      onPointerCancel={release}
      onClick={click}
      onDragStart={(event) => event.preventDefault()}
      className="absolute inset-0 touch-none select-none group-data-zoomed/viewer:cursor-grab group-data-zoomed/viewer:active:cursor-grabbing"
    >
      <div ref={row} className="absolute inset-0">
        {photos.map(
          (photo, position) =>
            Math.abs(position - index) <= 1 && (
              <div
                key={`${position} ${photo.src}`}
                data-current={position === index || undefined}
                aria-hidden={position !== index}
                inert={position !== index}
                className="absolute inset-0"
                style={{ translate: `calc(${position - index} * (100% + ${gap}px)) 0` }}
              >
                <div className="[container-type:size] absolute inset-x-(--side) top-(--top) bottom-(--bottom) grid place-items-center">
                  <Picture photo={photo} findSmall={() => findSmall(position)} />
                </div>
              </div>
            ),
        )}
      </div>
    </div>
  );
}
