import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { sayWhen, TimeAgo } from "@/components/presets/time-ago";

const now = Date.parse("2026-12-25T09:00:00Z");
const say = (date: string, more = {}) => sayWhen(Date.parse(date), now, { locale: "en-US", length: "long", days: 30, timeZone: "UTC", ...more });

beforeEach(() => void vi.useFakeTimers({ now }));
afterEach(() => void vi.useRealTimers());

test("the words for the past and the future", () => {
  expect(say("2026-12-25T08:59:30Z")).toBe("now");
  expect(say("2026-12-25T08:01:00Z")).toBe("59 minutes ago");
  expect(say("2026-12-25T07:01:00Z")).toBe("1 hour ago");
  // Four hours, although it was the day before.
  expect(sayWhen(Date.parse("2026-12-24T22:00:00Z"), Date.parse("2026-12-25T02:00:00Z"), { locale: "en-US", length: "long", days: 30, timeZone: "UTC" })).toBe("4 hours ago");
  expect(say("2026-12-24T11:00:00Z")).toBe("yesterday");
  expect(say("2026-12-26T23:00:00Z")).toBe("tomorrow");
  expect(say("2026-12-25T09:59:40Z")).toBe("in 1 hour");
  expect(say("2026-12-11T09:00:00Z")).toBe("2 weeks ago");
  expect(say("2026-03-25T09:00:00Z")).toBe("Mar 25");
  expect(say("2025-03-25T09:00:00Z")).toBe("Mar 25, 2025");
  expect(say("2025-03-25T09:00:00Z", { days: Infinity })).toBe("last year");
  expect(say("2026-12-25T08:55:00Z", { locale: "de-DE", length: "short" })).toBe("vor 5 Min.");
});

test("it stays right by itself, and draws again only when the words change", () => {
  const drawn = vi.fn();
  render(<TimeAgo ref={drawn} date={now - 58_000} tip={false} />);
  expect(screen.getByText("now")).toBeTruthy();
  act(() => void vi.advanceTimersByTime(5000));
  expect(screen.getByText("1 minute ago")).toBeTruthy();
  act(() => void vi.advanceTimersByTime(120_000));
  expect(screen.getByText("3 minutes ago")).toBeTruthy();
  expect(vi.getTimerCount()).toBe(1);
});

test("the server writes the date, and the exact time is there for screen readers", () => {
  expect(renderToString(<TimeAgo date={now - 60_000} tip={false} />)).toContain("Dec 25, 2026");
  render(<TimeAgo date={now - 60_000} timeZone="Europe/Berlin" />);
  const time = document.querySelector("time")!;
  expect(document.getElementById(time.getAttribute("aria-describedby")!)?.textContent).toBe("Fri, Dec 25, 2026, 9:59 AM GMT+1");
});

test("a date that cannot be read shows nothing", () => {
  const { container } = render(<TimeAgo date="soon" />);
  expect(container.textContent).toBe("");
});
