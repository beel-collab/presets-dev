"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Release, ReleaseCheck, ReleaseHandlers, Rollout } from "@/components/presets/release-checklist";

/**
 * Stands in for your server, and plays a made-up release. A real hook reads the release from your server, for example
 * over a stream, and sends each decision there. Your server decides if a release may start, not this page.
 */
export function useSampleRelease(): { release: Release; checks: ReleaseCheck[]; rollout: Rollout } & Required<ReleaseHandlers> {
  const [sample] = useState(createSample);
  const state = useSyncExternalStore(sample.subscribe, sample.read, sample.read);
  useEffect(() => sample.begin(), [sample]);
  return { release: sampleRelease, ...state, ...sample.handlers };
}

/** How long the sample watches each step. Real releases take hours. */
const watch = 6000;
const me = "Lena Hoff";

function createSample() {
  let state: { checks: ReleaseCheck[]; rollout: Rollout } = { checks: sampleChecks, rollout: { state: "waiting", percent: 0 } };
  const listeners = new Set<() => void>();
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let nextStep: ReturnType<typeof setTimeout>;

  function save(next: Partial<typeof state>) {
    state = { ...state, ...next };
    listeners.forEach((listener) => listener());
  }
  const change = (id: string, to: Partial<ReleaseCheck>) => save({ checks: state.checks.map((check) => (check.id === id ? { ...check, ...to } : check)) });
  function later(run: () => void, time: number) {
    const timer = setTimeout(run, time);
    timers.add(timer);
    return timer;
  }
  const wait = (time: number) => new Promise<void>((resolve) => later(resolve, time));
  const isSignInFine = () => state.checks.some(({ id, state }) => id === "signin" && state === "passed");

  function goTo(percent: number, careful = true) {
    clearTimeout(nextStep);
    // People who passed the failed check over see what it does.
    const bad = !isSignInFine() && percent >= 25;
    const health = [
      { label: "Errors", before: "0.3%", now: bad ? "2.1%" : "0.3%", bad },
      { label: "Pages open in", before: "1.4 s", now: "1.2 s" },
    ];
    if (percent >= 100) return save({ rollout: { state: "done", percent, health } });
    const now = Date.now();
    save({ rollout: { state: "rolling", percent, health: bad && careful ? health.map((one) => ({ ...one, bad: false, now: one.before })) : health, since: now, nextAt: now + watch } });
    if (bad && careful) nextStep = later(() => save({ rollout: { state: "stopped", percent, health, problem: "Errors went from 0.3% to 2.1%." } }), watch / 2);
    else nextStep = later(() => goTo(sampleRelease.steps.find((step) => step > percent)!, careful), watch);
  }

  const handlers: Required<ReleaseHandlers> = {
    async onRun(id) {
      const { detail } = state.checks.find((check) => check.id === id)!;
      const isSignInFine = id === "signin";
      change(id, { state: "running", detail: isSignInFine ? "Trying 6 browsers" : "Checking again" });
      later(() => change(id, isSignInFine ? { state: "passed", detail: "Fine in 6 of 6" } : { state: "failed", detail }), 2600);
    },
    async onApprove(id) {
      await wait(500);
      change(id, { state: "passed", detail: "Said yes" });
    },
    async onRemind(id) {
      await wait(500);
      later(() => change(id, { state: "passed", detail: "Said yes" }), 3000);
    },
    async onPassOver(id, reason) {
      await wait(500);
      change(id, { passedOver: { by: me, reason } });
    },
    async onCountAgain(id) {
      await wait(300);
      change(id, { passedOver: undefined });
    },
    async onStart() {
      await wait(700);
      goTo(sampleRelease.steps[0]);
    },
    async onGoOn() {
      await wait(400);
      const { percent, state: now, problem } = state.rollout;
      // After a stop by a person it stays at the same step, and is watched once more.
      if (now === "stopped" && !problem) return goTo(percent);
      goTo(sampleRelease.steps.find((step) => step > percent) ?? 100, !problem);
    },
    async onStop() {
      clearTimeout(nextStep);
      const { percent, health } = state.rollout;
      save({ rollout: { state: "stopped", percent, health } });
    },
    async onTakeBack() {
      clearTimeout(nextStep);
      await wait(300);
      save({ rollout: { state: "back", percent: 0 } });
    },
  };

  return {
    handlers,
    read: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    begin() {
      later(() => change("projects", { state: "passed", detail: "All 9,300 projects can be opened" }), 5000);
      return () => timers.forEach(clearTimeout);
    },
  };
}

// Sample content: the next version of an app for software teams.
const sampleRelease: Release = {
  version: "4.2",
  previous: "4.1",
  title: "Presets app 4.2",
  summary: "14 changes. New: approve agent runs on your phone.",
  people: 48_200,
  steps: [5, 25, 50, 100],
};

const sampleChecks: ReleaseCheck[] = [
  { id: "tests", title: "All tests pass", state: "passed", detail: "412 of 412 in 3 minutes", blocks: true },
  { id: "signin", title: "Sign-in works in every browser", state: "failed", detail: "In one of 6, the button stays gray", blocks: true },
  { id: "projects", title: "Old projects can still be opened", state: "running", detail: "Testing 9,300 projects", blocks: true, strict: true },
  { id: "owen", title: "Texts and prices", state: "passed", detail: "Said yes", blocks: true, person: { name: "Owen Adams" } },
  { id: "lena", title: "How it looks", state: "waiting", blocks: true, person: { name: me, you: true } },
  { id: "paige", title: "Support is ready for questions", state: "waiting", detail: "Asked yesterday", blocks: true, person: { name: "Paige Nash" } },
  { id: "size", title: "App size, limit 20 MB", state: "failed", detail: "It has 21.4 MB, 1.9 MB more than 4.1" },
  { id: "words", title: "Every text is in German, too", state: "passed", detail: "638 of 638" },
];
