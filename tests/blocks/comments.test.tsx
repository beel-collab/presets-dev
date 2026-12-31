import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { type Comment, type CommentChange, Comments } from "@/components/presets/comments";

const lena = { id: "lena", name: "Lena Hoff" };
const make = (): Comment[] => [{ id: "c1", author: { id: "owen", name: "Owen Adams" }, at: "2026-03-11T09:05:00Z", body: { text: "Is the poster ready?", mentions: [] } }];
const talk = (onSave: (change: CommentChange) => Promise<unknown>, comments: Comment[] | undefined = make()) => <Comments comments={comments} me={lena} lists={{}} onSave={onSave} now="2026-03-12T15:20:00Z" timeZone="UTC" />;
const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "New comment" });

test("sends the comment as it was written, with the person who wrote it", async () => {
  const onSave = vi.fn(async () => {});
  render(talk(onSave));
  await userEvent.type(box(), "Almost");
  await userEvent.click(screen.getByRole("button", { name: /^Comment/ }));
  expect(onSave).toHaveBeenCalledWith({ type: "add", comment: expect.objectContaining({ author: lena, at: "2026-03-12T15:20:00Z", body: { text: "Almost", mentions: [] } }) });
});

test("a comment that was not sent says so, and goes back into the box", async () => {
  render(talk(() => Promise.reject(new Error("no"))));
  await userEvent.type(box(), "Almost");
  await userEvent.click(screen.getByRole("button", { name: /^Comment/ }));
  expect(await screen.findByText("Not sent.")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Edit" }));
  expect(box().value).toBe("Almost");
});

test("two quick changes that both failed do not leave the first one", async () => {
  const answers: (() => void)[] = [];
  render(talk(() => new Promise((_, reject) => answers.push(() => reject(new Error("no"))))));
  await userEvent.click(screen.getByRole("button", { name: "Mark as done" }));
  await userEvent.click(screen.getByRole("button", { name: /^Done/ }));
  await userEvent.click(screen.getByRole("button", { name: "Open again" }));
  for (let index = 0; index < 2; index++) await act(async () => answers[index]());
  await userEvent.click(screen.getByRole("button", { name: "Undo" }));
  expect(screen.queryByRole("button", { name: "Open again" })).toBeNull();
  expect(screen.getByRole("button", { name: "Mark as done" })).toBeTruthy();
});

test("without comments it shows gray shapes, with an empty list it says so", () => {
  const { rerender } = render(<Comments me={lena} lists={{}} onSave={async () => {}} />);
  expect(screen.getByText("Loading")).toBeTruthy();
  rerender(talk(async () => {}, []));
  expect(screen.getByText("No comments yet")).toBeTruthy();
});
