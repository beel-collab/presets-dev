import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { ElasticSlider } from "@/components/presets/elastic-slider";
import Basic from "@/registry/examples/elastic-slider/basic";
import TextSize from "@/registry/examples/elastic-slider/text-size";

test("the examples render", () => {
  for (const Example of [Basic, TextSize]) render(<Example />).unmount();
});

test("keys change the value", () => {
  const onValueChange = vi.fn();
  render(<ElasticSlider aria-label="Volume" defaultValue={98} onValueChange={(value) => onValueChange(value)} />);
  const slider = screen.getByRole("slider", { name: "Volume" });
  fireEvent.keyDown(slider, { key: "ArrowRight" });
  fireEvent.keyDown(slider, { key: "ArrowRight" });
  fireEvent.keyDown(slider, { key: "ArrowRight" });
  expect(onValueChange.mock.calls).toEqual([[99], [100]]);
});

test("a key at the end pushes the icon there, and it comes back", () => {
  vi.useFakeTimers();
  render(<ElasticSlider aria-label="Volume" defaultValue={100} start={<b>quiet</b>} end={<b>loud</b>} />);
  const at = (icon: string) => screen.getByText(icon).parentElement!.style.transform;
  fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
  expect(at("loud")).toBe("translateX(5px)");
  expect(at("quiet")).toBe("translateX(0px)");
  act(() => vi.advanceTimersByTime(100));
  expect(at("loud")).toBe("translateX(0px)");
  vi.useRealTimers();
});
