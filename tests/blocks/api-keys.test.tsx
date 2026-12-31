import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ApiKeys, type ApiKeysProps } from "@/components/presets/api-keys";
import type { ApiKey } from "@/components/presets/api-keys-row";

const secret = "presets_demo_this_is_not_a_real_key_TEST";
const key: ApiKey = { id: "1", name: "Online shop", start: "presets_demo_", end: "K7QD", access: "read", limit: null, used: 12 };
const usual: ApiKeysProps = { keys: [key], onCreate: async () => ({ id: "new", secret }), onChange: async () => {}, onRevoke: async () => {} };
async function make(name: string) {
  await userEvent.click(screen.getByRole("button", { name: "Create key" }));
  await userEvent.type(await screen.findByRole("textbox", { name: "Name" }), name);
  await userEvent.dblClick(screen.getAllByRole("button", { name: "Create key" }).at(-1)!);
}
async function choose(action: string) {
  await userEvent.click(screen.getByRole("button", { name: "Actions for Online shop" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: action }));
}

test("shows a new key only after the server gave it back", async () => {
  let finish = () => {};
  const onCreate = vi.fn(() => new Promise<{ id: string; secret: string }>((resolve) => (finish = () => resolve({ id: "new", secret }))));
  const { container } = render(<ApiKeys {...usual} onCreate={onCreate} />);
  await make("Newsletter");
  expect(onCreate).toHaveBeenCalledExactlyOnceWith({ name: "Newsletter", access: "read", limit: null, ends: null });
  expect(container.textContent).not.toContain("Copy the key now");
  finish();
  expect(await screen.findByText(secret)).toBeTruthy();
});

test("says when no key was made, shows none, and keeps the name", async () => {
  render(<ApiKeys {...usual} onCreate={() => Promise.reject(new Error("no"))} />);
  await make("Newsletter");
  expect(await screen.findByText("The key was not created. Try again.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Copy key" })).toBeNull();
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Name" }).value).toBe("Newsletter");
});

test("a key that was not revoked still counts as working", async () => {
  render(<ApiKeys {...usual} onRevoke={() => Promise.reject(new Error("no"))} />);
  await choose("Revoke key");
  await userEvent.click(await screen.findByRole("button", { name: "Revoke key" }));
  expect(await screen.findByText("The key still works. Try again.")).toBeTruthy();
  expect(screen.queryByText(/^Revoked/)).toBeNull();
});

test("the same keys in a new list do not bring a revoked key back", async () => {
  const { rerender } = render(<ApiKeys {...usual} />);
  await choose("Revoke key");
  await userEvent.click(await screen.findByRole("button", { name: "Revoke key" }));
  expect(await screen.findByText(/^Revoked/)).toBeTruthy();
  rerender(<ApiKeys {...usual} keys={[{ ...key }]} />);
  expect(screen.getByText(/^Revoked/)).toBeTruthy();
});

test("a very short key does not break the page", async () => {
  render(<ApiKeys {...usual} onCreate={async () => ({ id: "new", secret: "demo" })} />);
  await make("Newsletter");
  expect(await screen.findByRole("button", { name: "Copy key" })).toBeTruthy();
});

test("without keys it shows gray shapes", () => {
  render(<ApiKeys {...usual} keys={undefined} />);
  expect(screen.getByText("Loading keys")).toBeTruthy();
});
