import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { type AgentTask, AgentTasks } from "@/components/presets/agent-tasks";

const task = (id: string, title: string): AgentTask => ({ id, title, task: `${title}, please`, state: "running", steps: [] });
const usual = { onAnswer: async () => {} };
async function startTask(text: string) {
  await userEvent.click(screen.getByRole("button", { name: "New task" }));
  await userEvent.type(await screen.findByRole("textbox", { name: "New task" }), `${text}{Enter}`);
}

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(1200);
});

test("opens the task people just started, also when it comes into the list later", async () => {
  const onNew = vi.fn(async () => "new");
  const old = [task("old", "Book a van")];
  const { rerender } = render(<AgentTasks {...usual} tasks={old} onNew={onNew} />);
  await startTask("Find a chair");
  expect(onNew).toHaveBeenCalledExactlyOnceWith("Find a chair");
  expect(screen.queryByRole("heading", { name: "Book a van, please" })).toBeNull();
  rerender(<AgentTasks {...usual} tasks={[task("new", "Find a chair"), ...old]} onNew={onNew} />);
  expect(await screen.findByRole("heading", { name: "Find a chair, please" })).toBeTruthy();
});

test("says when a task did not start, and keeps the text", async () => {
  render(<AgentTasks {...usual} tasks={[]} onNew={() => Promise.reject(new Error("no"))} />);
  await startTask("Find a chair");
  expect(await screen.findByText(/^Not sent/)).toBeTruthy();
  expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: "New task" }).value).toBe("Find a chair");
});

test("says when a task was not stopped", async () => {
  const onStop = vi.fn(() => Promise.reject(new Error("no")));
  render(<AgentTasks {...usual} tasks={[task("a", "Book a van")]} onStop={onStop} />);
  await userEvent.click(screen.getByRole("button", { name: /Stop/ }));
  expect(await screen.findByText("It was not stopped. Try again.")).toBeTruthy();
  expect(onStop).toHaveBeenCalledExactlyOnceWith("a");
});

test("without tasks it shows gray shapes, and with an empty list it says so", () => {
  const { rerender } = render(<AgentTasks {...usual} />);
  expect(screen.getByText("Loading")).toBeTruthy();
  rerender(<AgentTasks {...usual} tasks={[]} />);
  expect(screen.getByText(/^No tasks yet/)).toBeTruthy();
});

test("shows what a task changed, with the failed check first", () => {
  const change = {
    added: 96,
    removed: 71,
    pull: { number: 482, href: "/pull/482", state: "draft" as const },
    checks: [{ name: "Build", state: "done" as const }, { name: "Tests", state: "failed" as const, detail: "2 of 148 tests failed", href: "/log" }],
  };
  render(<AgentTasks {...usual} defaultOpen="b" tasks={[task("a", "Book a van"), { ...task("b", "Move the tests"), change }]} />);
  expect(screen.getByRole("heading", { name: "Move the tests, please" })).toBeTruthy();
  const card = within(screen.getByRole("region", { name: "Changes" }));
  expect(card.getByText("1 of 2 checks failed")).toBeTruthy();
  expect(card.getAllByRole("listitem")[0].textContent).toMatch(/^Tests, Failed/);
  expect(card.getByRole("link", { name: "Review" }).getAttribute("href")).toBe("/pull/482");
  expect(card.getByRole("link", { name: "Log of Tests" }).getAttribute("href")).toBe("/log");
});
