import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { GenerationStats } from "@/components/presets/generation-stats";
import Basic from "@/registry/examples/generation-stats/basic";
import Live from "@/registry/examples/generation-stats/live";

afterEach(() => vi.useRealTimers());
const line = () => screen.getByRole("button").textContent;

test("the examples open", () => {
  render(<Basic />);
  render(<Live />);
  expect(screen.getAllByRole("button", { name: /About this answer/ }).length).toBe(3);
});

test("the line says the time, the speed, the length and the cost", async () => {
  render(<GenerationStats startedAt={1000} firstAt={1500} endedAt={3500} written={200} cost={0.0083} />);
  expect(line()).toBe("About this answer: 2.5 sec·100 tokens/s·200 tokens·$0.0083");
  await userEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText("0.5 sec")).toBeTruthy();
});

test("leaves out what is not known, and never shows a wrong speed", () => {
  render(<GenerationStats startedAt={0} endedAt={75_000} written={0} cost={1.5} />);
  expect(line()).toBe("About this answer: 1 min 15 sec·0 tokens·$1.50");
});

test("the speed counts the time of thinking, because its tokens count too", () => {
  render(<GenerationStats startedAt={0} thinkingAt={1000} firstAt={3000} endedAt={5000} written={400} />);
  expect(line()).toMatch(/100 tokens\/s/);
});

test("counts while the answer comes in, and stops at the end", () => {
  vi.useFakeTimers({ now: 10_000 });
  const { rerender } = render(<GenerationStats startedAt={10_000} />);
  act(() => vi.advanceTimersByTime(2000));
  expect(line()).toMatch(/Waiting 2\.0 sec/);
  rerender(<GenerationStats startedAt={10_000} firstAt={12_000} written={100} />);
  act(() => vi.advanceTimersByTime(1000));
  expect(line()).toMatch(/Writing 3\.0 sec·100 tokens\/s/);
  rerender(<GenerationStats startedAt={10_000} firstAt={12_000} endedAt={14_000} written={100} />);
  act(() => vi.advanceTimersByTime(5000));
  expect(line()).toMatch(/: 4\.0 sec·50 tokens\/s/);
});

test("ref and own props reach the box", () => {
  const ref = createRef<HTMLDivElement>();
  render(<GenerationStats ref={ref} data-mine="yes" startedAt={0} endedAt={1} />);
  expect(ref.current?.dataset.mine).toBe("yes");
});
