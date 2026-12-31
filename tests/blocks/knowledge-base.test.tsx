import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { KnowledgeBase } from "@/components/presets/knowledge-base";
import { type KnowledgeServer, type KnowledgeSource, ReadError } from "@/components/presets/knowledge-base-parts";

const list = (): KnowledgeSource[] => [{ id: "rules", kind: "note", name: "House rules", text: "Quiet at night.", state: "ready", passages: 2, readAt: "2027-03-01" }];
const makeServer = (part: Partial<KnowledgeServer> = {}): KnowledgeServer => ({ read: vi.fn().mockResolvedValue({ passages: 1 }), remove: vi.fn().mockResolvedValue(undefined), restore: vi.fn().mockResolvedValue(undefined), search: vi.fn().mockResolvedValue([]), ...part });
const box = () => screen.getByRole("textbox", { name: "Address of a page, or a note" });

test("adds a note, and an equal list from the parent does not throw it away", async () => {
  const server = makeServer();
  const { rerender } = render(<KnowledgeBase sources={list()} server={server} />);
  await userEvent.type(box(), "Dogs are welcome.");
  await userEvent.click(screen.getByRole("button", { name: "Add note" }));
  expect(server.read).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ kind: "note", text: "Dogs are welcome." }), expect.anything());
  await userEvent.click(screen.getByRole("button", { name: "Actions for House rules" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));
  rerender(<KnowledgeBase sources={list()} server={server} />);
  expect(screen.getByText("House rules is removed. The assistant does not use it any more.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Actions for Dogs are welcome." })).toBeTruthy();
});

test("says in words why reading did not work", async () => {
  const server = makeServer({
    read: () => {
      throw new ReadError("There is no text in it.");
    },
  });
  render(<KnowledgeBase sources={[]} server={server} />);
  await userEvent.type(box(), "Dogs");
  await userEvent.click(screen.getByRole("button", { name: "Add note" }));
  expect((await screen.findAllByText(/There is no text in it\./)).length).toBeGreaterThan(0);
});

test("Undo waits until removing is over", async () => {
  let finish = () => {};
  const server = makeServer({ remove: vi.fn(() => new Promise<void>((resolve) => (finish = resolve))) });
  render(<KnowledgeBase sources={list()} server={server} />);
  await userEvent.click(screen.getByRole("button", { name: "Actions for House rules" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));
  await userEvent.click(await screen.findByRole("button", { name: "Undo, bring back House rules" }));
  expect(server.restore).not.toHaveBeenCalled();
  await act(async () => finish());
  expect(server.restore).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: "rules" }));
});

test("without sources it is loading, and an empty list says so", () => {
  const { rerender } = render(<KnowledgeBase server={makeServer()} />);
  expect(screen.getByText("Loading the sources")).toBeTruthy();
  rerender(<KnowledgeBase sources={[]} server={makeServer()} />);
  expect(screen.getByText("No sources yet")).toBeTruthy();
});
