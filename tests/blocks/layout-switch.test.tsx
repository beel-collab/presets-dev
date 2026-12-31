import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { LayoutSwitch, type Poster, type Stage } from "@/components/presets/layout-switch";

const make = (stage: Stage = "drawing"): Poster[] => [{ id: "swim", title: "Harbor swim", customer: "Water Club", note: "Two blues", size: "A2", copies: 120, due: "2026-04-02", stage }];
const list = (onStageChange: (ids: string[], stage: Stage) => Promise<unknown>, posters = make()) => <LayoutSwitch posters={posters} hrefOf={({ id }) => `/posters/${id}`} onStageChange={onStageChange} />;
const isAt = (stage: string) => expect(screen.getByRole("combobox", { name: `Stage of Harbor swim: ${stage}` })).toBeTruthy();
async function set(stage: string) {
  await userEvent.click(screen.getByRole("combobox", { name: /^Stage of Harbor swim/ }));
  await userEvent.click(await screen.findByRole("option", { name: stage }));
}

test("shows your items and saves a new stage", async () => {
  const save = vi.fn(async () => {});
  render(list(save));
  expect(screen.getByRole("link", { name: "Harbor swim" }).getAttribute("href")).toBe("/posters/swim");
  await set("Ready");
  expect(save).toHaveBeenCalledWith(["swim"], "ready");
  isAt("Ready");
});

test("after two changes that both failed, the stage is the one the server has", async () => {
  const answers: (() => void)[] = [];
  render(list(() => new Promise((_, reject) => answers.push(() => reject(new Error("no"))))));
  await set("Checking");
  await set("Ready");
  await act(async () => answers[0]());
  isAt("Ready");
  await act(async () => answers[1]());
  isAt("Drawing");
});

test("a newer stage from the server counts more than what people changed before", async () => {
  const save = async () => {};
  const { rerender } = render(list(save));
  await set("Checking");
  rerender(list(save, make("drawing")));
  isAt("Checking");
  rerender(list(save, make("printing")));
  isAt("Printing");
});
