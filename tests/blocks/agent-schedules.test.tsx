import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AgentSchedules, type AgentSchedulesProps } from "@/components/presets/agent-schedules";
import type { ScheduleCalls, ScheduledTask } from "@/components/presets/agent-schedules-when";

const no = () => Promise.reject(new Error("no"));
const calls: ScheduleCalls = { runNow: async () => ({ state: "done" }), setPaused: async () => {}, save: async () => "new", remove: async () => {} };
const task: ScheduledTask = { id: "a", name: "Sum up the orders", job: "Read all orders.", when: { kind: "day", time: "08:00" }, timeZone: "Europe/Berlin", runs: [] };
const usual: AgentSchedulesProps = { now: "2026-12-24T13:20:00Z", timeZone: "Europe/Berlin", tasks: [task], calls };
const onOff = () => screen.getByRole("switch", { name: "Sum up the orders, on" });
const isOn = () => onOff().getAttribute("aria-checked");
const open = () => userEvent.click(screen.getByRole("button", { name: /^Sum up the orders/ }));

test("saves a new task with the schedule people wrote in words", async () => {
  const save = vi.fn(calls.save);
  render(<AgentSchedules {...usual} calls={{ ...calls, save }} />);
  await userEvent.click(screen.getByRole("button", { name: "New task" }));
  await userEvent.type(await screen.findByRole("textbox", { name: "What should the agent do?" }), "Read the reviews.");
  await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "Reviews");
  await userEvent.type(screen.getByRole("textbox", { name: "When?" }), "mon and thu 9:30");
  await userEvent.click(screen.getByRole("button", { name: "Start the schedule" }));
  await vi.waitFor(() => expect(save).toHaveBeenCalledExactlyOnceWith({ name: "Reviews", job: "Read the reviews.", when: { kind: "week", days: [1, 4], time: "09:30" }, timeZone: "Europe/Berlin" }, undefined));
  expect(await screen.findByText(/^Reviews is saved/)).toBeTruthy();
});

test("the form cannot close while it saves, and a failure is said there", async () => {
  let fail = () => {};
  const save = () => new Promise<string>((_, reject) => (fail = () => reject(new Error("no"))));
  render(<AgentSchedules {...usual} calls={{ ...calls, save }} />);
  await open();
  await userEvent.click(await screen.findByRole("button", { name: "Change" }));
  await userEvent.type(await screen.findByRole("textbox", { name: "Name" }), " of today");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await userEvent.keyboard("{Escape}");
  fail();
  expect(await screen.findByText("It was not saved. Try again.")).toBeTruthy();
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Name" }).value).toBe("Sum up the orders of today");
});

test("says that it is paused only after the server did, and goes back when it did not", async () => {
  const setPaused = vi.fn(no);
  render(<AgentSchedules {...usual} calls={{ ...calls, setPaused }} />);
  await userEvent.click(onOff());
  expect(await screen.findByText("It is not paused. Try again.")).toBeTruthy();
  expect(screen.queryByText("Sum up the orders is paused.")).toBeNull();
  expect(setPaused).toHaveBeenCalledWith("a", true);
  expect(isOn()).toBe("true");
});

test("a quick change of mind also reaches the server", async () => {
  const answers: (() => void)[] = [];
  const setPaused = vi.fn(() => new Promise<void>((resolve) => answers.push(resolve)));
  render(<AgentSchedules {...usual} calls={{ ...calls, setPaused }} />);
  await userEvent.dblClick(onOff());
  expect(isOn()).toBe("true");
  expect(setPaused.mock.calls).toEqual([["a", true]]);
  answers[0]();
  await vi.waitFor(() => expect(setPaused.mock.calls).toEqual([["a", true], ["a", false]]));
  answers[1]();
  expect(await screen.findByText("Sum up the orders runs again.")).toBeTruthy();
});

test("the same tasks in a new list do not undo a pause", async () => {
  const { rerender } = render(<AgentSchedules {...usual} />);
  await userEvent.click(onOff());
  rerender(<AgentSchedules {...usual} tasks={[{ ...task }]} />);
  expect(isOn()).toBe("false");
});

test("without tasks it shows gray shapes", () => {
  render(<AgentSchedules {...usual} tasks={undefined} />);
  expect(screen.getByText("Loading the tasks")).toBeTruthy();
});

test("has a bar for each past run, and says how many failed", () => {
  const runs = Array.from({ length: 30 }, (_, index) => ({ id: `${index}`, at: `2026-12-${String(24 - (index % 20)).padStart(2, "0")}T07:00:00Z`, state: index === 2 ? ("failed" as const) : ("done" as const), seconds: 10 + index }));
  render(<AgentSchedules {...usual} tasks={[{ ...task, runs }]} />);
  expect(screen.getByText("Last 24 runs").textContent).toBe("Last 24 runs, 1 failed");
  expect(screen.getAllByTitle(/, failed/)).toHaveLength(1);
});
