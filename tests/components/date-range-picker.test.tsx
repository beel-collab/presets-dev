import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { getToday } from "@/components/presets/calendar-dates";
import { DateRangeButton, writeRange } from "@/components/presets/date-range-picker";
import Basic from "@/registry/examples/date-range-picker/basic";
import Filter from "@/registry/examples/date-range-picker/filter";

const range = { start: "2026-11-03", end: "2026-11-16" };
const open = async () => {
  fireEvent.click(screen.getByRole("button"));
  return screen.findByRole("dialog");
};

test("the examples render", () => {
  for (const Example of [Basic, Filter]) render(<Example />).unmount();
});

test("the two days are written short, and in the language of the reader", () => {
  expect(writeRange(range)).toBe("Nov 3 – 16, 2026");
  expect(writeRange({ start: "2026-12-29", end: "2027-01-04" })).toBe("Dec 29, 2026 – Jan 4, 2027");
  expect(writeRange({ start: "2026-11-03", end: "2026-11-03" })).toBe("Nov 3, 2026");
  expect(writeRange(range, "de-DE")).toBe("3.–16. Nov. 2026");
});

test("it waits for both days, then closes", async () => {
  const onValueChange = vi.fn();
  render(<DateRangeButton label="Report dates" defaultValue={range} onValueChange={onValueChange} />);
  expect(screen.getByRole("button").textContent).toBe("Report dates: Nov 3 – 16, 2026");
  await open();
  fireEvent.click(screen.getByRole("button", { name: "Tuesday, November 10, 2026" }));
  expect(onValueChange).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Friday, November 6, 2026" }));
  expect(onValueChange.mock.calls).toEqual([[{ start: "2026-11-06", end: "2026-11-10" }]]);
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("a quick choice picks at once, and one past the last day is blocked", async () => {
  const onValueChange = vi.fn();
  render(<DateRangeButton label="Report dates" max="2020-01-01" onValueChange={onValueChange} presets={[{ label: "Today", getRange: (today) => ({ start: today, end: today }) }, { label: "Old", getRange: () => ({ start: "2019-01-01", end: "2019-01-02" }) }]} />);
  await open();
  expect((screen.getByRole("button", { name: "Today" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Old" }));
  expect(onValueChange.mock.calls).toEqual([[{ start: "2019-01-01", end: "2019-01-02" }]]);
});

test("clearable goes back to no dates", async () => {
  const onValueChange = vi.fn();
  render(<DateRangeButton clearable label="Day" placeholder="Any day" defaultValue={{ start: getToday(), end: getToday() }} onValueChange={onValueChange} />);
  await open();
  fireEvent.click(screen.getByRole("button", { name: "Any day" }));
  expect(onValueChange.mock.calls).toEqual([[null]]);
  await waitFor(() => expect(screen.getByRole("button").textContent).toBe("Day: Any day"));
});
