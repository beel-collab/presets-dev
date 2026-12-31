import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { type KeyProvider, type ProviderKey, ProviderKeys } from "@/components/presets/provider-keys";
import { cleanKey } from "@/components/presets/provider-keys-row";
import Basic from "@/registry/examples/provider-keys/basic";
import First from "@/registry/examples/provider-keys/first";

const providers: KeyProvider[] = [
  { id: "a", name: "Alder", prefix: "ald_" },
  { id: "b", name: "Birch", prefix: "bi-" },
];
const works: ProviderKey = { end: "9999", state: "works", note: "Tested just now", usedFor: "The chat" };
const calls = () => ({ onSave: vi.fn(async () => works), onTest: vi.fn(async () => works), onRemove: vi.fn(async () => {}) });
const button = (name: string | RegExp) => screen.getByRole("button", { name });

test("the examples open", () => {
  render(<Basic />);
  render(<First />);
  expect(screen.getAllByText("Anthropic").length).toBe(2);
});

test("tests and saves a key, and never shows it again", async () => {
  const all = calls();
  const { container } = render(<ProviderKeys providers={providers} keys={{}} {...all} />);
  await userEvent.click(button("Add key for Alder"));
  await userEvent.type(screen.getByLabelText("Key"), ' ALDER_KEY="ald_secret_9999" {Enter}');
  expect(all.onSave).toHaveBeenCalledExactlyOnceWith("a", "ald_secret_9999");
  expect(await screen.findByText("Works")).toBeTruthy();
  expect(container.innerHTML).not.toContain("secret");
  await waitFor(() => expect(document.activeElement).toBe(button("More for Alder")));
});

test("a refused key stays in the field, with the reason", async () => {
  render(<ProviderKeys providers={providers} keys={{ a: works }} {...calls()} onSave={() => Promise.reject(new Error("Alder does not know this key."))} />);
  await userEvent.click(button("More for Alder"));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Replace key" }));
  await userEvent.type(await screen.findByLabelText("New key"), "ald_wrong{Enter}");
  expect((await screen.findByRole("alert")).textContent).toBe("Alder does not know this key.");
  expect((screen.getByLabelText("New key") as HTMLInputElement).value).toBe("ald_wrong");
  expect(screen.getByText("Works")).toBeTruthy();
});

test("a key at the wrong service moves to the right one", async () => {
  render(<ProviderKeys providers={providers} keys={{}} {...calls()} />);
  await userEvent.click(button("Add key for Alder"));
  await userEvent.type(screen.getByLabelText("Key"), "bi-1234567890");
  await userEvent.click(button("Use it there"));
  const birch = screen.getByRole("listitem", { name: "Birch" });
  expect((within(birch).getByLabelText("Key") as HTMLInputElement).value).toBe("bi-1234567890");
  expect(screen.queryByText(/This looks like/)).toBeNull();
});

test("removing says what stops, and a failure keeps the key", async () => {
  render(<ProviderKeys providers={providers} keys={{ a: works }} {...calls()} onRemove={() => { throw new TypeError("fetch failed"); }} />);
  await userEvent.click(button("More for Alder"));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Remove key" }));
  expect(await screen.findByText(/This will stop working: The chat\./)).toBeTruthy();
  await userEvent.click(button("Remove key"));
  expect((await screen.findByRole("alert")).textContent).toBe("It was not removed. Try again.");
  expect(screen.getByText("Works")).toBeTruthy();
});

test("cleans what gets copied along", () => {
  expect(["Bearer abc", "export MY_KEY='abc';", "a b\nc", "abc=="].map(cleanKey)).toEqual(["abc", "abc", "abc", "abc=="]);
});
