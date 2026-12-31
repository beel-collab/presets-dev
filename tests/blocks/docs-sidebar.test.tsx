import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { DocsSidebar } from "@/components/presets/docs-sidebar";
import { markParts } from "@/components/presets/docs-sidebar-find";

const items = [{ title: "Start", items: [{ title: "Set up", href: "/set-up" }, { title: "First firing", href: "/first" }] }];
const versions = [
  { id: "4", label: "Controller 4" },
  { id: "3", label: "Controller 3" },
];

test("a click gives the address to the router", async () => {
  const onNavigate = vi.fn();
  render(
    <DocsSidebar items={items} current="/set-up" onNavigate={onNavigate}>
      <h1>Set up</h1>
    </DocsSidebar>,
  );
  await userEvent.click(screen.getAllByRole("link", { name: "First firing" })[0]);
  expect(onNavigate).toHaveBeenCalledExactlyOnceWith("/first");
});

test("no switch for versions that nobody can change", () => {
  const { rerender } = render(<DocsSidebar items={items} current="/set-up" versions={versions}>Text</DocsSidebar>);
  expect(screen.queryByRole("combobox", { name: "Version" })).toBeNull();
  rerender(<DocsSidebar items={items} current="/set-up" versions={versions} onVersionChange={vi.fn()}>Text</DocsSidebar>);
  expect(screen.getByRole("combobox", { name: "Version" })).toBeTruthy();
});

test("marks the right letters after an emoji", () => {
  expect(markParts("🔥 Fire", ["fire"])).toEqual([
    { text: "🔥 ", isFound: false },
    { text: "Fire", isFound: true },
  ]);
});
