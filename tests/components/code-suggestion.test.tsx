import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { CodeSuggestion } from "@/components/presets/code-suggestion";
import Basic from "@/registry/examples/code-suggestion/basic";
import Change from "@/registry/examples/code-suggestion/change";
import Writing from "@/registry/examples/code-suggestion/writing";
import { inOrder, toPlace, toRows } from "@/registry/components/code-suggestion-edit";

const start = "const total";
const idea = { from: start.length, to: start.length, text: " = price + tax;" };
const field = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const setup = (props = {}) => {
  const onAnswer = vi.fn();
  render(<CodeSuggestion file="a.ts" delay={0} defaultValue={start} defaultSuggestion={idea} suggest={async () => null} onAnswer={onAnswer} {...props} />);
  return onAnswer;
};

test("Tab takes all of it, and the code only changes then", async () => {
  const onValueChange = vi.fn();
  setup({ onValueChange });
  expect(field().value).toBe(start);
  await userEvent.click(field());
  await userEvent.tab();
  expect(field().value).toBe("const total = price + tax;");
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("const total = price + tax;");
});

test("word by word, then refuse the rest", async () => {
  const onAnswer = setup();
  const word = screen.getByRole("button", { name: /One word/ });
  await userEvent.click(word);
  await userEvent.click(word);
  expect(field().value).toBe("const total = price");
  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("button", { name: /Take/ })).toBeNull();
  expect(field().value).toBe("const total = price");
  expect(onAnswer.mock.calls.map(([answer]) => answer)).toEqual(["word", "word", "refused"]);
});

test("typing the same keeps the rest, typing something else asks again", async () => {
  const suggest = vi.fn(async ({ before }: { before: string }) => `/* after ${before.length} */`);
  setup({ suggest });
  await userEvent.type(field(), " =", { initialSelectionStart: start.length });
  expect(screen.getByRole("status").textContent).toContain("price + tax;");
  expect(suggest).not.toHaveBeenCalled();
  await userEvent.keyboard("9");
  expect(await screen.findByText("/* after 14 */")).toBeTruthy();
});

test("changes a line further down, and says when nothing arrived", async () => {
  const suggest = vi.fn().mockRejectedValue(new Error("no"));
  setup({ suggest, defaultValue: "a\nold\nb", defaultSuggestion: { from: 2, to: 5, text: "new\nlines" } });
  await userEvent.click(screen.getByRole("button", { name: /Take/ }));
  expect(field().value).toBe("a\nnew\nlines\nb");
  expect(await screen.findByRole("button", { name: "Try again" })).toBeTruthy();
});

test("the examples open", () => {
  render(<><Basic /><Change /><Writing /></>);
  expect(screen.getAllByRole("textbox")).toHaveLength(3);
});

const list = { defaultValue: "one\ntwo\nsix", defaultSuggestion: [{ from: 8, to: 11, text: "three" }, { from: 0, to: 3, text: "1", note: "Shorter." }, { from: 4, to: 4, text: "a " }] };

test("several changes: take one, refuse one, and the others move along", async () => {
  const onAnswer = setup(list);
  expect(screen.getByText("Shorter.")).toBeTruthy();
  expect(screen.getByRole("status").textContent).toContain("1 of 3, line 1.");
  await userEvent.click(screen.getByRole("button", { name: "Next change" }));
  await userEvent.click(screen.getByRole("button", { name: "Next change" }));
  await userEvent.click(screen.getByRole("button", { name: /^Take(?! all)/ }));
  expect(field().value).toBe("one\ntwo\nthree");
  expect(field().selectionStart).toBe(0);
  await userEvent.keyboard("{Escape}");
  await userEvent.tab();
  expect(field().value).toBe("one\na two\nthree");
  expect(onAnswer.mock.calls.map(([answer]) => answer)).toEqual(["taken", "refused", "taken"]);
  expect(screen.getByRole("status").textContent).toBe("2 of 3 changes taken");
});

test("several changes: all at once, and typing before them keeps them", async () => {
  const onAnswer = setup({ ...list, defaultSuggestion: list.defaultSuggestion.slice(0, 1) .concat(list.defaultSuggestion[2]) });
  await userEvent.type(field(), "0", { initialSelectionStart: 0, initialSelectionEnd: 0 });
  await userEvent.click(screen.getByRole("button", { name: /Take all/ }));
  expect(field().value).toBe("0one\na two\nthree");
  expect(onAnswer).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("status").textContent).toBe("All 2 changes taken");
});

test("a place on the screen leads to the same place in the code", () => {
  const rows = toRows("one\ntwo\nsix", [], inOrder(list.defaultSuggestion));
  const shown = rows.map(({ runs }) => runs.map(({ text }) => text).join("")).join("\n");
  expect(shown).toBe("one\n1\na two\nsix\nthree");
  expect(toPlace(rows, shown.indexOf("two"))).toBe(4);
  expect(toPlace(rows, shown.indexOf("six") + 1)).toBe(9);
  expect(toPlace(rows, shown.length)).toBe(11);
});
