import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { PromptEditor, type PromptEditorProps } from "@/components/presets/prompt-editor";

const live = { number: 1, text: "Answer {{guest}}.", by: "Sam Ortiz", date: "2026-12-01" };
const usual: PromptEditorProps = { name: "Reply", versions: [live], draft: "Answer {{guest}} kindly.", values: { guest: "Marta" }, run: async function* () {}, onPublish: async (next) => ({ ...next, by: "Sam Ortiz", date: "2026-12-02" }) };
async function publish(note: string) {
  await userEvent.click(screen.getByRole("button", { name: "Publish" }));
  await userEvent.type(await screen.findByRole("textbox", { name: "What changed?" }), note);
  await userEvent.click(screen.getByRole("button", { name: "Publish version 2" }));
}

test("publishes the draft with its note, and says so after the server did", async () => {
  let finish = () => {};
  const onPublish = vi.fn<PromptEditorProps["onPublish"]>((next) => new Promise((resolve) => (finish = () => resolve({ ...next, by: "Sam Ortiz", date: "2026-12-02" }))));
  render(<PromptEditor {...usual} onPublish={onPublish} />);
  await publish("Kinder");
  expect(onPublish).toHaveBeenCalledExactlyOnceWith({ number: 2, text: "Answer {{guest}} kindly.", note: "Kinder" });
  expect(screen.queryByText("Version 2 is live.")).toBeNull();
  finish();
  expect(await screen.findByText("Version 2 is live.")).toBeTruthy();
});

test("says when it was not published, and keeps the note", async () => {
  render(<PromptEditor {...usual} onPublish={() => Promise.reject(new Error("no"))} />);
  await publish("Kinder");
  expect(await screen.findByText("It was not published. Try again.")).toBeTruthy();
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "What changed?" }).value).toBe("Kinder");
  expect(screen.getByText("Version 1 is live. Your draft is not published yet.")).toBeTruthy();
});

test("an answer people stopped stays stopped, also when the server ends it in peace", async () => {
  let end = () => {};
  const run = vi.fn<PromptEditorProps["run"]>(async function* () {
    await new Promise<void>((resolve) => (end = resolve));
  });
  render(<PromptEditor {...usual} run={run} />);
  await userEvent.click(screen.getByRole("button", { name: "Try the draft" }));
  expect(run).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ prompt: "Answer Marta kindly.", values: { guest: "Marta" } }));
  await new Promise((resolve) => setTimeout(resolve, 450));
  await userEvent.click(screen.getByRole("button", { name: "Stop" }));
  await act(async () => end());
  expect(screen.getByText("You stopped it here.")).toBeTruthy();
});

test("without versions it shows gray shapes", () => {
  render(<PromptEditor {...usual} versions={undefined} />);
  expect(screen.getByText("Loading the prompt")).toBeTruthy();
});
