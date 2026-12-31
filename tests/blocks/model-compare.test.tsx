import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ModelCompare, type ModelCompareProps } from "@/components/presets/model-compare";
import type { ComparedModel } from "@/components/presets/model-compare-score";

const names: [ComparedModel, ComparedModel] = [{ name: "Alder 3" }, { name: "Birch Mini" }];
async function* text(value: string) {
  yield value;
}
const usual: ModelCompareProps = { defaultRound: { question: "Why?", texts: ["One", "Two"] }, answer: ({ side }) => text(side === "a" ? "First text" : "Second text"), reveal: async () => names };
Element.prototype.scrollBy ??= () => {};

test("the names appear only after the pick is saved, and it is saved once", async () => {
  let finish = () => {};
  const reveal = vi.fn(() => new Promise<typeof names>((resolve) => (finish = () => resolve(names))));
  render(<ModelCompare {...usual} reveal={reveal} />);
  await userEvent.dblClick(screen.getByRole("button", { name: "B is better" }));
  expect(reveal).toHaveBeenCalledExactlyOnceWith({ question: "Why?", pick: "b" });
  expect(screen.queryByText("Birch Mini")).toBeNull();
  finish();
  expect(await screen.findByText(/^You chose Birch Mini/)).toBeTruthy();
});

test("a pick that was not saved shows no names and does not count", async () => {
  render(<ModelCompare {...usual} reveal={() => Promise.reject(new Error("no"))} />);
  await userEvent.click(screen.getByRole("button", { name: "A is better" }));
  expect(await screen.findByText("Your pick was not saved. Try again.")).toBeTruthy();
  expect(screen.queryByText("Your picks so far")).toBeNull();
  expect(screen.getByRole("button", { name: "A is better" })).toBeTruthy();
});

test("asks the question for both sides, and says when one answer did not arrive", async () => {
  const answer = vi.fn<ModelCompareProps["answer"]>(({ side }) => {
    if (side === "b") throw new Error("no");
    return text("First text");
  });
  const { rerender } = render(<ModelCompare {...usual} defaultRound={undefined} questions={["Does it work?"]} answer={answer} />);
  await userEvent.click(screen.getByRole("button", { name: "Does it work?" }));
  expect(await screen.findByText("One of the answers did not arrive.")).toBeTruthy();
  rerender(<ModelCompare {...usual} defaultRound={undefined} />);
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("Second text", {}, { timeout: 3000 })).toBeTruthy();
});
