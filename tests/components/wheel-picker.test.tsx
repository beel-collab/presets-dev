import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test } from "vitest";
import { Wheel, WheelPicker } from "@/components/presets/wheel-picker";

function Hours({ start = 9 }) {
  const [hour, setHour] = useState(start);
  return (
    <WheelPicker aria-label="Time">
      <Wheel label="Hour" name="hour" options={Array.from({ length: 24 }, (_, index) => index)} value={hour} onValueChange={setHour} />
    </WheelPicker>
  );
}

const wheel = () => screen.getByRole("listbox", { name: "Hour" });
const chosen = () => screen.getByRole("option", { selected: true }).textContent;
const press = (key: string, timeStamp = 0) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  Object.defineProperty(event, "timeStamp", { value: timeStamp });
  fireEvent(wheel(), event);
};

test("arrow keys, Home and End choose, and stop at the ends", () => {
  render(<Hours />);
  press("ArrowDown");
  expect(chosen()).toBe("10");
  press("PageDown");
  expect(chosen()).toBe("15");
  press("End");
  press("ArrowDown");
  expect(chosen()).toBe("23");
  press("Home");
  expect(chosen()).toBe("0");
  expect(wheel().getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { selected: true }).id);
});

test("typing goes to a number with two digits, and starts over after a pause", () => {
  render(<Hours />);
  press("1", 1000);
  expect(chosen()).toBe("1");
  press("7", 1300);
  expect(chosen()).toBe("17");
  press("2", 5000);
  expect(chosen()).toBe("2");
  // There is no 29, so 9 starts over.
  press("9", 5200);
  expect(chosen()).toBe("9");
});

test("pressing an option chooses it, and the form gets it", () => {
  const { container } = render(<Hours />);
  fireEvent.click(screen.getByRole("option", { name: "11" }));
  expect(container.querySelector<HTMLInputElement>("input[name=hour]")?.value).toBe("11");
});
