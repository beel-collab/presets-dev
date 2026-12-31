import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { AiChat, type AiChatProps } from "@/components/presets/ai-chat";
import type { Chat, StreamAnswer } from "@/components/presets/ai-chat-state";

const chat = (id: string, title: string, status?: "streaming"): Chat => ({
  id,
  title,
  date: Date.now(),
  messages: [
    { id: `${id}-0`, from: "person", text: "Is the oven on?" },
    { id: `${id}-1`, parent: `${id}-0`, from: "ai", text: "It is", status },
  ],
});
const stream: StreamAnswer = async function* () {
  yield { type: "text", text: "Hello back" };
};
const usual: AiChatProps = { chats: [], stream, onSave: async () => {}, onDelete: async () => {} };
const box = () => screen.getByRole("textbox", { name: "Message" });

afterEach(() => {
  delete (Element.prototype as Partial<Element>).animate;
});

test("saves the chat with the question and the finished answer", async () => {
  const onSave = vi.fn(async (chat: Chat) => void chat);
  render(<AiChat {...usual} onSave={onSave} />);
  await userEvent.type(box(), "Hello{Enter}");
  await vi.waitFor(() => expect(onSave.mock.lastCall?.[0].messages.at(-1)).toMatchObject({ text: "Hello back", status: "done" }));
  expect(onSave.mock.lastCall?.[0]).toMatchObject({ title: "Hello", messages: [{ from: "person", text: "Hello" }, { from: "ai" }] });
});

test("says when a chat was not saved, and tries again", async () => {
  const onSave = vi.fn<AiChatProps["onSave"]>(() => {
    throw new Error("no");
  });
  render(<AiChat {...usual} onSave={onSave} />);
  await userEvent.type(box(), "Hello{Enter}");
  const problem = await screen.findByText(/^Not saved: “Hello”/);
  onSave.mockImplementation(async () => {});
  await userEvent.click(within(problem.parentElement!).getByRole("button", { name: "Try again" }));
  await vi.waitFor(() => expect(screen.queryByText(/^Not saved/)).toBeNull());
});

test("two saves of one chat never overtake each other", async () => {
  const finish: (() => void)[] = [];
  const onSave = vi.fn(() => new Promise<void>((resolve) => finish.push(resolve)));
  render(<AiChat {...usual} onSave={onSave} />);
  await userEvent.type(box(), "Hello{Enter}");
  await screen.findAllByRole("button", { name: "Copy" });
  await act(() => new Promise((resolve) => setTimeout(resolve, 30)));
  expect(onSave).toHaveBeenCalledTimes(1);
  finish[0]();
  await vi.waitFor(() => expect(onSave).toHaveBeenCalledTimes(2));
});

test("an answer that was cut off by closing the page does not block the chat", () => {
  render(<AiChat {...usual} chats={[chat("a", "Oven", "streaming")]} />);
  expect(screen.queryByRole("button", { name: "Stop" })).toBeNull();
  expect(screen.getByText("You stopped this answer", { exact: false })).toBeTruthy();
});

test("a chat that was not deleted comes back", async () => {
  // The line that runs out is over at once.
  Element.prototype.animate = () => {
    const animation = { cancel() {}, pause() {}, play() {}, onfinish: undefined as (() => void) | undefined };
    setTimeout(() => animation.onfinish?.());
    return animation as never;
  };
  const onDelete = vi.fn(async () => {
    throw new Error("no");
  });
  render(<AiChat {...usual} chats={[chat("a", "Oven"), chat("b", "Holiday")]} onDelete={onDelete} />);
  const list = within(screen.getByRole("complementary", { name: "Past chats" }));
  await userEvent.click(list.getByRole("button", { name: "Actions for Holiday" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Delete" }));
  expect(await screen.findByText(/Not deleted: “Holiday”/)).toBeTruthy();
  expect(onDelete).toHaveBeenCalledExactlyOnceWith("b");
  expect(list.getByRole("button", { name: "Holiday" })).toBeTruthy();
});

test("a file that did not upload leaves the message in the box", async () => {
  const { container } = render(<AiChat {...usual} onUpload={() => Promise.reject(new Error("no"))} />);
  await userEvent.upload(container.querySelector<HTMLInputElement>("input[type=file]")!, new File(["a"], "menu.pdf"));
  await userEvent.type(box(), "Read this{Enter}");
  expect(await screen.findByText(/^Not sent/)).toBeTruthy();
  expect((box() as HTMLTextAreaElement).value).toBe("Read this");
});
