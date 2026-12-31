import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { SettingsSearch } from "@/components/presets/settings-search";
import type { SettingsPage } from "@/components/presets/settings-search-pages";

const pages: SettingsPage[] = [
  {
    name: "General",
    settings: [
      { id: "sounds", name: "Sounds", type: "switch" },
      { id: "motion", name: "Less motion", type: "switch" },
    ],
  },
];
const values = { sounds: false, motion: false };
const isOn = (name: string) => screen.getByRole("switch", { name }).getAttribute("aria-checked") === "true";
const press = (name: string) => userEvent.click(screen.getByRole("switch", { name }));

/** Answers when the test says so. */
function slowServer() {
  const answers: { yes: () => void; no: () => void }[] = [];
  const onSave = vi.fn(() => new Promise<void>((resolve, reject) => answers.push({ yes: resolve, no: () => reject(new Error("no")) })));
  return { onSave, answer: (index: number, kind: "yes" | "no") => act(async () => answers[index][kind]()) };
}

test("saves each change with its id", async () => {
  const onSave = vi.fn(async () => {});
  render(<SettingsSearch pages={pages} values={values} onSave={onSave} />);
  await press("Sounds");
  expect(onSave).toHaveBeenCalledExactlyOnceWith("sounds", true);
  expect(isOn("Sounds")).toBe(true);
});

test("after two changes that both failed, it shows what is really saved", async () => {
  const { onSave, answer } = slowServer();
  render(<SettingsSearch pages={pages} values={values} onSave={onSave} />);
  await press("Sounds");
  await press("Sounds");
  await answer(0, "no");
  await answer(1, "no");
  expect(isOn("Sounds")).toBe(false);
  expect(screen.getByText("That did not save. Try again.")).toBeTruthy();
});

test("when only the second change failed, the first one stays", async () => {
  const { onSave, answer } = slowServer();
  render(<SettingsSearch pages={pages} values={values} onSave={onSave} />);
  await press("Sounds");
  await press("Sounds");
  await answer(0, "yes");
  await answer(1, "no");
  expect(isOn("Sounds")).toBe(true);
});

test("each setting that did not save says so", async () => {
  render(
    <SettingsSearch
      pages={pages}
      values={values}
      onSave={() => {
        throw new Error("no");
      }}
    />,
  );
  await press("Sounds");
  await press("Less motion");
  expect(await screen.findAllByText("That did not save. Try again.")).toHaveLength(2);
});

test("without values it shows gray shapes, never made-up settings", () => {
  render(<SettingsSearch pages={pages} onSave={vi.fn()} />);
  expect(screen.queryByRole("switch")).toBeNull();
});

const more: SettingsPage[] = [
  {
    name: "Look",
    settings: [
      { id: "theme", name: "Theme", type: "choice", choices: ["Light", "Dark"].map((value) => ({ value, label: value })) },
      { id: "city", name: "City", type: "choice", choices: ["Berlin", "Lisbon", "Oslo", "Rome"].map((value) => ({ value, label: value })) },
    ],
  },
];

test("a few short choices stand side by side, and more are in a list", async () => {
  const onSave = vi.fn(async () => {});
  render(<SettingsSearch pages={more} values={{ theme: "Light", city: "Oslo" }} onSave={onSave} />);
  expect(screen.getByRole("combobox", { name: "City" }).textContent).toContain("Oslo");
  await userEvent.click(within(screen.getByRole("radiogroup", { name: "Theme" })).getByRole("radio", { name: "Dark" }));
  expect(onSave).toHaveBeenCalledExactlyOnceWith("theme", "Dark");
});

test("can start with a search, and goes to the setting that was found", async () => {
  render(<SettingsSearch pages={more} values={{ theme: "Light", city: "Oslo" }} defaultSearch="them" onSave={vi.fn()} />);
  await userEvent.click(screen.getByRole("option", { name: /Theme/ }));
  expect(document.activeElement?.closest("[data-setting]")?.getAttribute("data-setting")).toBe("theme");
});
