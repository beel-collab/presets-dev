import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ImportWizard } from "@/components/presets/import-wizard";
import { fields } from "@/registry/examples/import-wizard/fields";

const usual = { fields, one: "customer", many: "customers" };

const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const file = (count: number) => `Name;Email\n${Array.from({ length: count }, (_, index) => `Person ${index};p${index}@presets.example`).join("\n")}`;
async function open(count: number) {
  await press("Try a sample file");
  await press("Next");
  await press(`Import ${count} customers`);
}

test("sends the rows by field, and says imported after the server did", async () => {
  let finish = () => {};
  const onImport = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<ImportWizard {...usual} onImport={onImport} sampleFile={file(2)} />);
  await open(2);
  expect(onImport).toHaveBeenCalledExactlyOnceWith([
    { name: "Person 0", email: "p0@presets.example" },
    { name: "Person 1", email: "p1@presets.example" },
  ]);
  expect(screen.queryByText("2 customers imported")).toBeNull();
  finish();
  expect(await screen.findByText("2 customers imported")).toBeTruthy();
});

test("after an error it says what is in, and goes on from there", async () => {
  const onImport = vi.fn<(rows: Record<string, string>[]) => Promise<void>>(async () => {});
  onImport.mockImplementationOnce(async () => {}).mockImplementationOnce(() => {
    throw new Error("no");
  });
  render(<ImportWizard {...usual} onImport={onImport} sampleFile={file(120)} />);
  await open(120);
  expect(await screen.findByText(/^100 customers are in\./)).toBeTruthy();
  await press("Try again");
  expect(await screen.findByText("120 customers imported")).toBeTruthy();
  expect(onImport.mock.calls.map(([rows]) => rows.length)).toEqual([100, 20, 20]);
});

test("has no sample file of its own", () => {
  render(<ImportWizard {...usual} onImport={vi.fn()} />);
  expect(screen.queryByRole("button", { name: "Try a sample file" })).toBeNull();
});

test("takes your own fields and words", async () => {
  const onImport = vi.fn(async () => {});
  const own = [{ id: "plate", label: "Plate", required: true, words: ["plate"] }];
  render(<ImportWizard fields={own} one="bike" many="bikes" onImport={onImport} sampleFile={"Plate\nAB 12\nCD 34"} />);
  expect(screen.getByText("Bring in your bikes")).toBeTruthy();
  await press("Try a sample file");
  await press("Next");
  await press("Import 2 bikes");
  expect(onImport).toHaveBeenCalledExactlyOnceWith([{ plate: "AB 12" }, { plate: "CD 34" }]);
  expect(await screen.findByText("2 bikes imported")).toBeTruthy();
});
