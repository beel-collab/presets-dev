import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { type Domain, DomainSetup, type DomainSetupProps } from "@/components/presets/domain-setup";
import type { RecordResult } from "@/components/presets/domain-setup-records";

const no = () => Promise.reject(new Error("no"));
const domain: Domain = { name: "hof.example", records: [{ id: "a", type: "A", name: "@", value: "192.0.2.24", result: { state: "missing" } }] };
const usual: DomainSetupProps = { domain, every: 0, onConnect: no, onCheck: async () => ({ a: { state: "found" } }), onRemove: no };

test("keeps the domain people typed, and shows the records from the server", async () => {
  const onConnect = vi.fn(async () => domain.records);
  render(<DomainSetup {...usual} domain={null} onConnect={onConnect} />);
  await userEvent.type(screen.getByRole("textbox", { name: "Domain" }), "https://www.Hof.example/shop");
  await userEvent.dblClick(screen.getByRole("button", { name: "Connect" }));
  expect(onConnect).toHaveBeenCalledExactlyOnceWith("hof.example");
  expect(await screen.findByRole("heading", { name: "hof.example" })).toBeTruthy();
});

test("a failed connect is said, and the domain stays in the field", async () => {
  render(<DomainSetup {...usual} domain={null} />);
  await userEvent.type(screen.getByRole("textbox", { name: "Domain" }), "hof.example");
  await userEvent.click(screen.getByRole("button", { name: "Connect" }));
  expect(await screen.findByText("That didn’t work. Try again.")).toBeTruthy();
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Domain" }).value).toBe("hof.example");
});

test("the same domain in a new object does not undo what a check found", async () => {
  const { rerender } = render(<DomainSetup {...usual} />);
  await userEvent.click(screen.getByRole("button", { name: "Check now" }));
  expect(await screen.findByText(/^Connected\./)).toBeTruthy();
  rerender(<DomainSetup {...usual} domain={{ ...domain }} />);
  expect(screen.getByText(/^Connected\./)).toBeTruthy();
});

test("a late answer for one domain does not count for the next one", async () => {
  let finish = () => {};
  const onCheck = () => new Promise<Record<string, RecordResult>>((resolve) => (finish = () => resolve({ a: { state: "found" } })));
  const { rerender } = render(<DomainSetup {...usual} onCheck={onCheck} />);
  await userEvent.click(screen.getByRole("button", { name: "Check now" }));
  rerender(<DomainSetup {...usual} onCheck={onCheck} domain={{ ...domain, name: "other.example" }} />);
  finish();
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(screen.queryByText(/^Connected\./)).toBeNull();
});

test("a domain without records is not connected, and a missing one is loading", () => {
  const { rerender } = render(<DomainSetup {...usual} domain={{ name: "hof.example", records: [] }} />);
  expect(screen.queryByText(/^Connected\./)).toBeNull();
  rerender(<DomainSetup {...usual} domain={undefined} />);
  expect(screen.getByLabelText("Loading your domain")).toBeTruthy();
});
