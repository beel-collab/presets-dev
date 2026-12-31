import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { CommandMenu } from "@/components/presets/command-menu";

test("two quick presses of Enter run a command once", () => {
  const onSelect = vi.fn();
  render(<CommandMenu groups={[{ items: [{ id: "new", title: "New file", onSelect }] }]} trigger={<button type="button">Search</button>} />);
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  const input = screen.getByRole("combobox");
  fireEvent.keyDown(input, { key: "Enter" });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(onSelect).toHaveBeenCalledTimes(1);
});

test("Escape on the Back button goes back one page and leaves the menu open", () => {
  render(
    <CommandMenu
      groups={[{ items: [{ id: "theme", title: "Change theme", groups: [{ items: [{ id: "dark", title: "Dark" }] }] }] }]}
      trigger={<button type="button">Search</button>}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
  const back = screen.getByRole("button", { name: /back/i });
  back.focus();
  fireEvent.keyDown(back, { key: "Escape" });
  expect(screen.getByRole("option", { name: /Change theme/ })).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole("combobox"));
});
