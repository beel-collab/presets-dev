import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AiWriter } from "@/components/presets/ai-writer";

const field = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Text" });
function choose(words: string) {
  field().focus();
  field().setSelectionRange(field().value.indexOf(words), field().value.indexOf(words) + words.length);
  act(() => void document.dispatchEvent(new Event("selectionchange")));
}

test("sends the chosen words and the wish, and reports the text only after Accept", async () => {
  const rewrite = vi.fn(async () => "one short line");
  const onChange = vi.fn();
  render(<AiWriter title="Note" text="Here is a very long line." rewrite={rewrite} onChange={onChange} />);
  choose("a very long line");
  await userEvent.click(screen.getByRole("button", { name: "Shorter" }));
  expect(rewrite).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: "a very long line", wish: "Shorter", before: "Here is ", after: "." }));
  await userEvent.click(await screen.findByRole("button", { name: "Accept" }));
  await vi.waitFor(() => expect(onChange).toHaveBeenCalledExactlyOnceWith({ title: "Note", text: "Here is one short line." }));
});

test("says when it did not work, and keeps the text and the wish", async () => {
  const rewrite = () => {
    throw new Error("no");
  };
  render(<AiWriter title="Note" text="Here is a line." rewrite={rewrite} onChange={() => {}} />);
  choose("a line");
  fireEvent.change(screen.getByRole("textbox", { name: "How should these words change?" }), { target: { value: "As a question" } });
  await userEvent.click(screen.getByRole("button", { name: "Rewrite" }));
  expect(await screen.findByText("That did not work. Try again.")).toBeTruthy();
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "How should these words change?" }).value).toBe("As a question");
  expect(field().value).toBe("Here is a line.");
});
