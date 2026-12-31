import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { DocumentReader } from "@/components/presets/document-reader";
import type { DocumentValue } from "@/components/presets/document-reader-values";

const make = (): DocumentValue[] => [
  { id: "from", label: "From", kind: "text", value: "Weber Mill" },
  { id: "net", label: "Without tax", kind: "amount", value: 13_810, isUnsure: true, options: [13_810, 13_310] },
];
const reader = (onSave: (values: DocumentValue[]) => Promise<unknown>, values: DocumentValue[] | undefined = make()) => (
  <DocumentReader title="Invoice" values={values} onSave={onSave}>
    <p>The page</p>
  </DocumentReader>
);
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

test("sends what people corrected, and says saved only after it is", async () => {
  let save = () => {};
  const onSave = vi.fn(() => new Promise<void>((resolve) => (save = resolve)));
  render(reader(onSave));
  await press("$133.10");
  await press("Save");
  expect(onSave).toHaveBeenCalledWith([make()[0], { ...make()[1], value: 13_310, isChecked: true, before: 13_810 }]);
  expect(screen.queryByRole("button", { name: "Saved" })).toBeNull();
  await act(async () => save());
  expect(screen.getByRole("button", { name: "Saved" })).toBeTruthy();
});

test("says when it was not saved, and keeps the correction", async () => {
  render(reader(() => Promise.reject(new Error("no"))));
  await press("$133.10");
  await press("Save");
  expect(await screen.findByText("It was not saved. Try again.")).toBeTruthy();
  expect(screen.getByText("$133.10")).toBeTruthy();
});

test("the same values in new objects keep what people checked", async () => {
  const { rerender } = render(reader(async () => {}));
  await press("$133.10");
  rerender(reader(async () => {}));
  expect(screen.getByText("$133.10")).toBeTruthy();
  expect(screen.getByText("1 corrected")).toBeTruthy();
});

test("a value that changed while it was saving is not called saved", async () => {
  let save = () => {};
  render(reader(() => new Promise<void>((resolve) => (save = resolve))));
  await press("$133.10");
  await press("Save");
  await userEvent.click(screen.getByRole("button", { name: /^From/ }));
  await userEvent.click(screen.getByRole("button", { name: "Change, From" }));
  await userEvent.type(screen.getByRole("textbox", { name: "From" }), "s{Enter}");
  await act(async () => save());
  expect(screen.queryByRole("button", { name: "Saved" })).toBeNull();
});

test("a day that is none does not break the page", () => {
  render(reader(async () => {}, [{ id: "date", label: "Date", kind: "date", value: "15.12.2026", isUnsure: true }]));
  expect(screen.getByText("15.12.2026")).toBeTruthy();
});

test("without values it is still reading", () => {
  render(
    <DocumentReader title="Invoice" onSave={async () => {}}>
      <p>The page</p>
    </DocumentReader>,
  );
  expect(screen.getByText("Reading the document")).toBeTruthy();
});
