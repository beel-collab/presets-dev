import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Toaster } from "@/components/presets/toast";
import Basic from "@/registry/examples/swipe-actions/basic";
import Failure from "@/registry/examples/swipe-actions/failure";

vi.stubGlobal("DOMMatrixReadOnly", class { m41 = 0; });

async function choose(row: string, action: string) {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: `Actions for ${row}` }));
  await user.click(await screen.findByRole("menuitem", { name: action }));
}

test("the menu removes a row, moves the focus to the next one, and Undo brings it back in its place", async () => {
  render(<><Basic /><Toaster /></>);
  await choose("the message from Owen Adams", "Archive");
  await waitFor(() => expect(screen.queryByText("Owen Adams")).toBeNull());
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Actions for the message from Paige Nash");
  await userEvent.click(await screen.findByRole("button", { name: "Undo" }));
  expect(screen.getAllByRole("listitem")[1].textContent).toContain("Owen Adams");
});

test("an action that keeps the row changes it in place", async () => {
  render(<Basic />);
  expect(screen.getAllByText("Unread", { selector: ".sr-only" })).toHaveLength(2);
  await choose("the message from Mira Solberg", "Read");
  expect(screen.getAllByText("Unread", { selector: ".sr-only" })).toHaveLength(1);
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
});

test("a row comes back when its action fails", async () => {
  render(<><Failure /><Toaster /></>);
  await choose("Agree on the launch date", "Delete");
  const row = screen.getByText("Agree on the launch date").closest("li")!;
  await waitFor(() => expect(row.className).toContain("pointer-events-none"));
  await screen.findAllByText("The task is still there");
  await waitFor(() => expect(row.className).not.toContain("pointer-events-none"));
});
