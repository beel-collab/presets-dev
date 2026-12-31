"use client";

import { type KeyboardEvent, type PointerEvent, type RefObject, useEffect, useEffectEvent, useRef, useState } from "react";

export interface Photo {
  url: string;
  width: number;
  height: number;
}

export const maxZoom = 4;

const limit = (value: number, size: number) => Math.min(Math.max(value, -size), size);

/** The size of the photo when it just fills the circle. */
export function coverSize({ width, height }: Photo, size: number) {
  const scale = size / Math.min(width, height);
  return { width: width * scale, height: height * scale };
}

/** Reads the picture. Fails when the browser does not know the type. */
export async function openPhoto(file: File): Promise<Photo> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { url, width: image.naturalWidth, height: image.naturalHeight };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

/** Cuts the square out of the photo. Never makes it larger than it was. */
export async function cropPhoto(photo: Photo, { x, y, zoom }: Position, size: number, outputSize: number) {
  const image = new Image();
  image.src = photo.url;
  await image.decode();
  const scale = (size / Math.min(photo.width, photo.height)) * zoom;
  const side = size / scale;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Math.min(outputSize, Math.round(side));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The photo could not be saved.");
  // JPG has no see-through parts. Without this they turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, photo.width / 2 - x / scale - side / 2, photo.height / 2 - y / scale - side / 2, side, side, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  if (!blob) throw new Error("The photo could not be saved.");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export interface Position {
  /** Pixels from the middle of the circle. */
  x: number;
  y: number;
  /** 1 just fills the circle. */
  zoom: number;
}

const middle: Position = { x: 0, y: 0, zoom: 1 };

/** Moves and zooms a photo in a circle: drag, pinch, wheel and keys. */
export function usePhotoPosition(circle: RefObject<HTMLElement | null>, image: RefObject<HTMLElement | null>, photo: Photo | undefined, size: number) {
  const [position, setPosition] = useState(middle);
  const [dragging, setDragging] = useState(false);
  // Off while the photo has to stay on the finger.
  const [glides, setGlides] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const speed = useRef({ x: 0, y: 0, time: 0 });

  function getRoom(zoom: number) {
    const cover = photo ? coverSize(photo, size) : { width: size, height: size };
    return { x: (cover.width * zoom - size) / 2, y: (cover.height * zoom - size) / 2 };
  }
  /** Keeps the circle filled. */
  function fit({ x, y, zoom }: Position): Position {
    const room = getRoom(zoom);
    return { x: limit(x, room.x), y: limit(y, room.y), zoom };
  }
  /** Zooms around a point, so what is under the finger stays there. */
  function zoomTo(from: Position, next: number, point = { x: 0, y: 0 }): Position {
    const zoom = Math.min(Math.max(next, 1), maxZoom);
    return { x: point.x - ((point.x - from.x) * zoom) / from.zoom, y: point.y - ((point.y - from.y) * zoom) / from.zoom, zoom };
  }
  function glideTo(next: Position) {
    setGlides(true);
    setPosition(fit(next));
  }
  function fromMiddle(event: { clientX: number; clientY: number }) {
    const box = circle.current?.getBoundingClientRect();
    return box ? { x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2 } : { x: 0, y: 0 };
  }

  const wheel = useEffectEvent((event: WheelEvent) => {
    event.preventDefault();
    setGlides(false);
    // Browsers report a pinch on a trackpad as a wheel with Ctrl, in smaller steps.
    const amount = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.002));
    setPosition((now) => fit(zoomTo(now, now.zoom * amount, fromMiddle(event))));
  });
  useEffect(() => {
    const element = circle.current;
    if (!photo || !element) return;
    // React listens to the wheel in a way that cannot stop the page from scrolling.
    const listen = (event: WheelEvent) => wheel(event);
    element.addEventListener("wheel", listen, { passive: false });
    return () => element.removeEventListener("wheel", listen);
  }, [circle, photo]);

  /** The middle of the fingers, and how far apart they are. */
  function measure() {
    const [a, b = a] = [...pointers.current.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, spread: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || pointers.current.size > 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, fromMiddle(event));
    speed.current = { x: 0, y: 0, time: event.timeStamp };
    if (glides && image.current) {
      // Catches the photo where it is while it still moves.
      const { a, e, f } = new DOMMatrixReadOnly(getComputedStyle(image.current).transform);
      setPosition({ x: e, y: f, zoom: a });
    }
    setGlides(false);
    setDragging(true);
  }
  function onPointerMove(event: PointerEvent) {
    const last = pointers.current.get(event.pointerId);
    if (!last) return;
    const before = measure();
    pointers.current.set(event.pointerId, fromMiddle(event));
    const after = measure();
    const [dx, dy] = [after.x - before.x, after.y - before.y];
    const time = Math.max(event.timeStamp - speed.current.time, 1);
    speed.current = { x: dx / time, y: dy / time, time: event.timeStamp };
    setPosition((now) => {
      const zoomed = zoomTo(now, (now.zoom * after.spread) / before.spread, after);
      const room = getRoom(zoomed.zoom);
      // Past the edge the photo gets heavier, and goes back when it is released.
      const pull = (at: number, by: number, room: number) => at + (Math.abs(at + by) > room && Math.sign(by) === Math.sign(at) ? by / 4 : by);
      return { x: pull(zoomed.x, dx, room.x), y: pull(zoomed.y, dy, room.y), zoom: zoomed.zoom };
    });
  }
  function onPointerUp(event: PointerEvent) {
    if (!pointers.current.delete(event.pointerId) || pointers.current.size) return;
    setDragging(false);
    // A finger that rested before it let go does not throw the photo.
    const throwing = event.timeStamp - speed.current.time < 60 ? 100 : 0;
    glideTo({ x: position.x + speed.current.x * throwing, y: position.y + speed.current.y * throwing, zoom: position.zoom });
  }
  function onKeyDown(event: KeyboardEvent) {
    const step = event.shiftKey ? 32 : 8;
    const next = {
      ArrowLeft: { ...position, x: position.x - step },
      ArrowRight: { ...position, x: position.x + step },
      ArrowUp: { ...position, y: position.y - step },
      ArrowDown: { ...position, y: position.y + step },
      "+": zoomTo(position, position.zoom + 0.2),
      "=": zoomTo(position, position.zoom + 0.2),
      "-": zoomTo(position, position.zoom - 0.2),
      "0": middle,
    }[event.key];
    if (!next || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    glideTo(next);
  }

  return {
    position,
    dragging,
    glides,
    zoomBy: (zoom: number) => {
      setGlides(false);
      setPosition((now) => fit(zoomTo(now, zoom)));
    },
    reset: () => {
      setGlides(false);
      setPosition(middle);
    },
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onKeyDown },
  };
}
