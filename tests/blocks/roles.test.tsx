import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Roles } from "@/components/presets/roles";

const permissions = [{ title: "Orders", list: [{ id: "see", name: "See orders" }, { id: "change", name: "Change orders", needs: "see" }] }];
const roles = [{ id: "owner", name: "Owner", people: 1, allowed: [], locked: true }, { id: "staff", name: "Staff", people: 4, allowed: [] as string[] }];
const box = (name: string) => screen.getByRole("checkbox", { name: new RegExp(`^Staff: ${name}`) });
const saved = [roles[0], { ...roles[1], allowed: ["change", "see"] }];

async function save() {
  await userEvent.click(screen.getByRole("button", { name: "Review and save" }));
  // A double click is not a yes.
  await new Promise((resolve) => setTimeout(resolve, 550));
  await userEvent.click(screen.getByRole("button", { name: "Save 2 changes" }));
}

test("saves the roles with what a permission needs, and says so only after that", async () => {
  let finish = () => {};
  const onSave = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<Roles roles={roles} permissions={permissions} onSave={onSave} />);
  await userEvent.click(box("Change orders"));
  await save();
  expect(onSave).toHaveBeenCalledExactlyOnceWith(saved);
  expect(screen.queryByText("Saved")).toBeNull();
  finish();
  expect(await screen.findByText("Saved")).toBeTruthy();
});

test("says when it was not saved, and keeps the changes", async () => {
  render(<Roles roles={roles} permissions={permissions} onSave={() => { throw new Error("no"); }} />);
  await userEvent.click(box("Change orders"));
  await save();
  expect(await screen.findByText(/didn’t save/)).toBeTruthy();
  expect(box("Change orders").getAttribute("aria-checked")).toBe("true");
});

test("the same roles in a new list keep the changes, and other roles are shown", async () => {
  const { rerender } = render(<Roles roles={roles} permissions={permissions} onSave={vi.fn()} />);
  await userEvent.click(box("See orders"));
  rerender(<Roles roles={roles.map((role) => ({ ...role }))} permissions={permissions} onSave={vi.fn()} />);
  expect(box("See orders").getAttribute("aria-checked")).toBe("true");
  rerender(<Roles roles={saved} permissions={permissions} onSave={vi.fn()} />);
  expect(box("Change orders").getAttribute("aria-checked")).toBe("true");
});
