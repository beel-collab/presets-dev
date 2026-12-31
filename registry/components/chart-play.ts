"use client";

import { useEffect, useRef, useState } from "react";

/** How long one step takes at normal speed, in milliseconds. The chart moves for the first part and then rests, so people can read. */
export const stepTime = 1500;
const movingPart = 0.6;

const isReduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays through the moments of a chart, and stops at the last one. With flow it never rests between two moments. */
export function usePlay(count: number, speed: number, flow = false) {
  const last = Math.max(count - 1, 0);
  // Below zero is the short wait before the first step. It starts behind the end, so it is at the last moment also when the moments come later.
  const [time, setTime] = useState(Infinity);
  const [isPlaying, setIsPlaying] = useState(false);
  const now = useRef(Infinity);

  function put(next: number) {
    now.current = next;
    setTime(next);
  }

  useEffect(() => {
    if (!isPlaying) return;
    function go(by: number) {
      const next = Math.min(now.current + by, last);
      now.current = next;
      setTime(next);
      if (next >= last) setIsPlaying(false);
    }
    if (isReduced()) {
      const timer = setInterval(() => go(Math.floor(now.current) + 1 - now.current), stepTime / speed);
      return () => clearInterval(timer);
    }
    let before: number | undefined;
    let frame = requestAnimationFrame(function step(stamp) {
      // After a pause of the browser it goes on where it was.
      go((Math.min(stamp - (before ?? stamp), 100) * speed) / stepTime);
      before = stamp;
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, speed, last]);

  const clamped = Math.min(Math.max(time, 0), last);
  const whole = Math.floor(clamped);
  const moving = Math.min((clamped - whole) / movingPart, 1);
  const at = flow ? clamped : whole + moving * moving * (3 - 2 * moving);

  return {
    isPlaying,
    /** Where the chart is. Between two moments it is not a whole number. */
    at: isPlaying ? at : Math.round(at),
    /** The moment the words and numbers are about. */
    moment: Math.round(at),
    /** The marks follow every frame, and need no transition of their own. */
    isRunning: isPlaying && time > 0,
    goTo(next: number) {
      setIsPlaying(false);
      put(Math.min(Math.max(next, 0), last));
    },
    /** Returns the moment it stopped at. */
    stop() {
      const moment = Math.round(at);
      setIsPlaying(false);
      put(moment);
      return moment;
    },
    play() {
      if (now.current >= last) put(isReduced() ? 0 : -0.4);
      setIsPlaying(true);
    },
  };
}
