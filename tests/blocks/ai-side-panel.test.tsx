import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AiSidePanel, type AiSidePanelProps } from "@/components/presets/ai-side-panel";

const page = [
  { id: "title", kind: "title" as const, text: "The boathouse" },
  { id: "price", kind: "text" as const, text: "The fee amounts to 320 dollars." },
];
const changes = [{ id: "c", block: "price", before: page[1].text, after: "It costs 320 dollars." }];
const messages = [{ id: "a", from: "ai" as const, text: "Here is a shorter one.", changes: ["c"] }];
const usual: AiSidePanelProps = { page, changes, messages, ask: async function* () {}, onPageChange: async () => {} };
const accept = () => userEvent.click(screen.getByRole("button", { name: "Accept" }));

test("saves the page with the change people accepted", async () => {
  const onPageChange = vi.fn(async () => {});
  render(<AiSidePanel {...usual} onPageChange={onPageChange} />);
  await accept();
  await vi.waitFor(() => expect(onPageChange).toHaveBeenCalledExactlyOnceWith([page[0], { ...page[1], text: "It costs 320 dollars." }]));
});

test("says when the page was not saved, and saves it again", async () => {
  const onPageChange = vi.fn<AiSidePanelProps["onPageChange"]>(() => {
    throw new Error("no");
  });
  render(<AiSidePanel {...usual} onPageChange={onPageChange} />);
  await accept();
  expect(await screen.findByText("The page is not saved.")).toBeTruthy();
  onPageChange.mockImplementation(async () => {});
  await userEvent.click(screen.getByRole("button", { name: "Save again" }));
  await vi.waitFor(() => expect(screen.queryByText("The page is not saved.")).toBeNull());
  expect(onPageChange).toHaveBeenLastCalledWith([page[0], { ...page[1], text: "It costs 320 dollars." }]);
});

test("a change for a part that does not exist does not wait for an answer", async () => {
  // Wide enough for the assistant beside the page.
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(1200);
  const ask: AiSidePanelProps["ask"] = async function* () {
    yield { type: "change", block: "made-up", text: "Nothing" };
    yield { type: "text", text: "Done" };
  };
  render(<AiSidePanel {...usual} changes={[]} messages={[]} ask={ask} pageQuestions={["Shorter?"]} />);
  await userEvent.click(screen.getByRole("button", { name: "Shorter?" }));
  expect(await screen.findByRole("button", { name: "Try again" })).toBeTruthy();
  expect(screen.queryByText(/waits? for your answer/)).toBeNull();
  expect(screen.queryByRole("region", { name: "Changes to the page" })).toBeNull();
});
