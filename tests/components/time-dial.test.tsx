import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { TimeDial } from "@/components/presets/time-dial";
import Basic from "@/registry/examples/time-dial/basic";
import Now from "@/registry/examples/time-dial/now";

const cities = [
  { name: "New York", timeZone: "America/New_York" },
  { name: "Kolkata", timeZone: "Asia/Kolkata" },
  { name: "Tokyo", timeZone: "Asia/Tokyo" },
];
const row = (name: string) => screen.getAllByRole("listitem").find((item) => item.textContent?.includes(name))?.textContent;

test("the examples render", () => {
  for (const Example of [Basic, Now]) render(<Example />).unmount();
});

test("the times in all cities follow, with the day when it is another one", () => {
  render(<TimeDial cities={cities} defaultValue="2027-03-15T14:00:00Z" />);
  expect(row("New York")).toBe("New YorkHome, at work10:00 AM");
  expect(row("Kolkata")).toBe("Kolkata9 h 30 min ahead, off work7:30 PM");
  // Page Up twice makes it 1 AM in Tokyo.
  fireEvent.keyDown(screen.getByRole("slider"), { key: "PageUp" });
  fireEvent.keyDown(screen.getByRole("slider"), { key: "PageUp" });
  expect(row("Tokyo")).toBe("Tokyo13 h ahead, off work1:00 AMTuesday");
});

test("keys go in quarters of an hour, and past midnight to the next day", () => {
  const onValueChange = vi.fn();
  render(<TimeDial cities={cities} defaultValue="2027-03-15T14:07:00Z" onValueChange={onValueChange} />);
  const dial = screen.getByRole("slider", { name: "Time in New York" });
  for (const key of ["ArrowRight", "ArrowLeft", "End", "ArrowRight"]) fireEvent.keyDown(dial, { key });
  expect(onValueChange.mock.calls.flat()).toEqual(["2027-03-15T14:15:00.000Z", "2027-03-15T14:00:00.000Z", "2027-03-16T03:45:00.000Z", "2027-03-16T04:00:00.000Z"]);
  expect(dial.getAttribute("aria-valuetext")).toBe("Tuesday, 12:00 AM. 2 of 3 at work.");
});

test("nobody works on a Saturday, unless it is a workday there", () => {
  render(<TimeDial cities={[cities[0], { ...cities[1], workdays: [6], hours: { start: "20:00", end: "04:00" } }]} defaultValue="2027-03-13T17:00:00Z" />);
  expect(row("New York")).toContain("day off");
  expect(row("Kolkata")).toContain("at work");
});
