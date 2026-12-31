import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { FeedbackBoard, type FeedbackServer } from "@/components/presets/feedback-board";
import type { Idea } from "@/components/presets/feedback-board-find";

// What jsdom does not have.
Element.prototype.animate = () => ({ cancel() {} }) as unknown as Animation;

const make = (): Idea[] => [
  { id: "games", title: "Lend out board games", author: "Lena Hoff", date: "2026-08-20", votes: 10, status: "open" },
  { id: "plugs", title: "More plugs", author: "Ben Oakley", date: "2026-12-17", votes: 5, status: "open" },
];
const fine: FeedbackServer = { vote: async () => {}, post: async (title, text) => ({ id: "new", title, text, author: "You", date: "2026-12-24", votes: 1, voted: true, status: "open" }) };
const board = (calls: Partial<FeedbackServer> = {}, ideas: Idea[] | undefined = make()) => <FeedbackBoard ideas={ideas} title="What is missing?" team="the team" calls={{ ...fine, ...calls }} />;
const voteOf = (title: string) => screen.getByRole("button", { name: new RegExp(`^Vote for “${title}”`) });

test("sends the vote, and the same ideas in new objects keep it", async () => {
  const vote = vi.fn(async () => {});
  const { rerender } = render(board({ vote }));
  await userEvent.click(voteOf("More plugs"));
  expect(vote).toHaveBeenCalledWith("plugs", true);
  rerender(board({ vote }));
  expect(voteOf("More plugs").getAttribute("aria-pressed")).toBe("true");
});

test("two votes that failed both say so, and both go back", async () => {
  render(board({ vote: () => Promise.reject(new Error("no")) }));
  await userEvent.click(voteOf("More plugs"));
  await userEvent.click(voteOf("Lend out board games"));
  expect(await screen.findAllByText("That vote was not saved. Try again.")).toHaveLength(2);
  expect(voteOf("More plugs").getAttribute("aria-pressed")).toBe("false");
});

test("quick votes are saved one after the other, and only the last one counts", async () => {
  const answers: (() => void)[] = [];
  const vote = vi.fn(() => new Promise<void>((resolve) => answers.push(resolve)));
  render(board({ vote }));
  await userEvent.click(voteOf("More plugs"));
  await userEvent.click(voteOf("More plugs"));
  expect(vote).toHaveBeenCalledTimes(1);
  await act(async () => answers[0]());
  expect(vote).toHaveBeenLastCalledWith("plugs", false);
});

test("an idea that was not posted stays in the field", async () => {
  const post = vi.fn(() => Promise.reject(new Error("no")));
  render(board({ post }));
  const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Your idea" });
  await userEvent.type(field, "Warmer chairs{Enter}");
  await userEvent.type(screen.getByRole("textbox", { name: "Why it would help" }), "Cold ones");
  await userEvent.click(screen.getByRole("button", { name: "Post idea" }));
  expect(post).toHaveBeenCalledWith("Warmer chairs", "Cold ones");
  expect(await screen.findByText("That was not posted. Your text is still here.")).toBeTruthy();
  expect(field.value).toBe("Warmer chairs");
});

test("without ideas it shows gray shapes, with an empty list it says so", () => {
  const { rerender } = render(<FeedbackBoard title="What is missing?" team="the team" calls={fine} />);
  expect(screen.queryByText("No ideas yet")).toBeNull();
  rerender(board({}, []));
  expect(screen.getByText("No ideas yet")).toBeTruthy();
});

test("every idea shows its status, and the filters show how many there are", async () => {
  render(board({}, [...make(), { ...make()[0], id: "seeds", title: "Swap seeds", status: "planned" }]));
  expect(screen.getAllByText("Open")).toHaveLength(3);
  await userEvent.click(screen.getByRole("button", { name: "Planned 1" }));
  expect(screen.getAllByRole("button", { name: /^Vote for/ })).toHaveLength(1);
  await userEvent.click(screen.getByRole("button", { name: "All 3" }));
  expect(screen.getAllByRole("button", { name: /^Vote for/ })).toHaveLength(3);
});
