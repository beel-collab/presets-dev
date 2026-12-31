import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Countdown } from "@/components/presets/countdown";

const now = Date.parse("2026-12-25T09:00:00Z");
const [minute, hour, day] = [60_000, 3_600_000, 86_400_000];
const name = () => screen.getByRole("timer").getAttribute("aria-label");
const pass = (time: number) => act(() => void vi.advanceTimersByTime(time));

beforeEach(() => void vi.useFakeTimers({ now }));
afterEach(() => void vi.useRealTimers());

test("it counts down, and shows seconds only on the last day", () => {
  render(
    <Countdown to={now + day + 500} label="Opens in" variant="inline">
      Open
    </Countdown>,
  );
  expect(screen.getByRole("timer").textContent).toBe("1d 0h 1m");
  pass(1500);
  expect(screen.getByRole("timer").textContent).toBe("23h 59m 59s");
  expect(name()).toBe("Opens in 23 hours, 59 minutes");
});

test("at zero it says so and calls onEnd once, also after the computer slept", () => {
  const onEnd = vi.fn();
  render(
    <Countdown to={now + 2 * hour} label="Opens in" onEnd={onEnd}>
      The doors are open.
    </Countdown>,
  );
  pass(3000);
  // The clock goes on, but no timer ran.
  vi.setSystemTime(now + 3 * hour);
  act(() => void document.dispatchEvent(new Event("visibilitychange")));
  expect(screen.queryByRole("timer")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("The doors are open.");
  pass(minute);
  expect(onEnd).toHaveBeenCalledTimes(1);
});

test("when it was over before, it only shows the end", () => {
  const onEnd = vi.fn();
  render(
    <Countdown to={now - 1} label="Opens in" onEnd={onEnd}>
      Open
    </Countdown>,
  );
  expect(screen.getByText("Open")).toBeTruthy();
  expect(onEnd).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

test("a screen reader hears it at one minute, and not each second", () => {
  render(
    <Countdown to={now + minute + 2000} label="Opens in">
      Open
    </Countdown>,
  );
  const said = new Set<string | null>();
  for (let step = 0; step < 40; step++) {
    said.add(screen.getByRole("status").textContent);
    pass(1000);
  }
  expect([...said]).toEqual(["", "Opens in 1 minute"]);
});

test("the server leaves the time out", () => {
  const html = renderToString(
    <Countdown to={now + day * 3} label="Opens in">
      Open
    </Countdown>,
  );
  expect(html).toContain('aria-label="Opens in"');
  expect(html).toContain("opacity-0");
  expect(html).not.toContain("3 days");
});
