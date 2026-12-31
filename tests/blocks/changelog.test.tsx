import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { Changelog, type ChangelogEntry } from "@/components/presets/changelog";

const entries: ChangelogEntry[] = [
  { id: "b", date: "2026-12-18", title: "Two rooms", text: "Book both.", changes: [{ kind: "new", text: "A second room." }] },
  { id: "a", date: "2026-12-01", title: "Faster", text: "It opens at once.", changes: [{ kind: "fixed", text: "An old mistake." }] },
];

test("marks what came out since the last visit", () => {
  render(<Changelog entries={entries} lastVisit="2026-12-10" />);
  expect(screen.getByText("1 update since you were here on December 10")).toBeTruthy();
  expect(screen.getByRole("link", { name: /Two rooms/ }).parentElement?.textContent).toContain("new for you");
  expect(screen.getByRole("link", { name: "Faster" }).parentElement?.textContent).not.toContain("new for you");
});

test("a first visit has no line, only the one after it", () => {
  render(<Changelog entries={entries} storageKey="test-first" />);
  expect(screen.queryByText(/you were here/)).toBeNull();
  expect(JSON.parse(localStorage.getItem("test-first")!).newest).toBe("b");
});

test("shows only one kind, and an empty list says so", async () => {
  const { rerender } = render(<Changelog entries={entries} lastVisit={null} />);
  await userEvent.click(screen.getByRole("button", { name: /Fixed/ }));
  expect(screen.queryByText("Two rooms")).toBeNull();
  rerender(<Changelog entries={[]} lastVisit={null} />);
  expect(screen.getByText("Nothing here yet")).toBeTruthy();
});
