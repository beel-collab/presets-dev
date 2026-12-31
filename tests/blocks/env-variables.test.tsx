import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { EnvVariables, type EnvVariablesProps } from "@/components/presets/env-variables";

const usual: EnvVariablesProps = {
  variables: [{ name: "BOOKING_LIMIT", values: { test: "40" } }],
  environments: [{ id: "test", name: "Test" }, { id: "live", name: "Live", live: true }],
  onSave: async () => {},
};
async function change() {
  await userEvent.click(screen.getByRole("button", { name: /^BOOKING_LIMIT/ }));
  await userEvent.type(await screen.findByRole("textbox", { name: "Live, value of BOOKING_LIMIT" }), "55");
  await userEvent.click(screen.getByRole("button", { name: "Review and save" }));
}

test("saves what changed, and says so only after the server did", async () => {
  let finish = () => {};
  const onSave = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<EnvVariables {...usual} onSave={onSave} />);
  await change();
  await userEvent.dblClick(await screen.findByRole("button", { name: "Save" }));
  expect(onSave).toHaveBeenCalledExactlyOnceWith([{ name: "BOOKING_LIMIT", before: { test: "40" }, after: { test: "40", live: "55" } }]);
  expect(screen.queryByText("1 change saved.")).toBeNull();
  finish();
  expect(await screen.findByText("1 change saved.")).toBeTruthy();
});

test("a failed save is said, and the changes stay", async () => {
  render(<EnvVariables {...usual} onSave={() => Promise.reject(new Error("no"))} />);
  await change();
  await userEvent.click(await screen.findByRole("button", { name: "Save" }));
  expect(await screen.findByText("Nothing was saved. Try again.")).toBeTruthy();
  expect(screen.getByText("1 unsaved change")).toBeTruthy();
});

test("the same variables in a new list do not undo a save", async () => {
  const { rerender } = render(<EnvVariables {...usual} />);
  await change();
  await userEvent.click(await screen.findByRole("button", { name: "Save" }));
  await screen.findByText("1 change saved.");
  rerender(<EnvVariables {...usual} variables={[{ name: "BOOKING_LIMIT", values: { test: "40" } }]} />);
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Live, value of BOOKING_LIMIT" }).value).toBe("55");
});

test("without variables and environments it shows gray shapes", () => {
  render(<EnvVariables onSave={async () => {}} />);
  expect(screen.getByText("Loading")).toBeTruthy();
});
