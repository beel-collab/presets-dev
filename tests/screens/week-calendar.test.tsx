import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Toaster } from "@/components/presets/toast";
import { WeekCalendar } from "@/components/presets/week-calendar";

const event = { id: "bowl", title: "First bowl", calendar: "lena", start: "2026-03-10T09:30", end: "2026-03-10T11:00" };
const usual = {
  calendars: [{ id: "lena", name: "Lena Hoff", look: "blue" as const }],
  now: "2026-03-11T10:40",
  timeZone: "Europe/Oslo",
  company: "Own Boats",
  pages: [],
  current: "/week",
  user: { name: "Kit Moss", email: "kit@own.example" },
};

test("deletes the event people chose, and brings it back when the server says no", async () => {
  const onSave = vi.fn(() => Promise.reject(new Error("no")));
  render(
    <>
      <WeekCalendar {...usual} events={[event]} onSave={onSave} />
      <Toaster />
    </>,
  );
  await userEvent.click(screen.getByRole("button", { name: /First bowl/ }));
  await userEvent.click(await screen.findByRole("button", { name: "Delete meeting" }));
  expect(onSave).toHaveBeenCalledExactlyOnceWith({ before: event, text: "Deleted “First bowl”" });
  expect((await screen.findAllByText(/^Not saved: Deleted/)).length).toBeGreaterThan(0);
  expect(screen.getByRole("button", { name: /First bowl/ })).toBeTruthy();
});

test("without events it is loading, and takes them when they arrive", () => {
  const { rerender } = render(<WeekCalendar {...usual} onRetry={vi.fn()} onSave={vi.fn()} />);
  expect(screen.getByText("The meetings did not load")).toBeTruthy();
  rerender(<WeekCalendar {...usual} events={[event]} onSave={vi.fn()} />);
  expect(screen.getByRole("button", { name: /First bowl/ })).toBeTruthy();
});
