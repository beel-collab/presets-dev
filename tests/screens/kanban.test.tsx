import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Kanban, type KanbanProps } from "@/components/presets/kanban";
import type { Task } from "@/components/presets/kanban-state";
import { Toaster } from "@/components/presets/toast";

const cover: Task = { id: "cover", title: "Cover", column: "todo", area: "Design", due: "2027-01-12" };
const workspaces = [{ id: "presets", name: "Presets", favorites: [], projects: [] }];
const page = (props: Partial<KanbanProps>) => (
  <>
    <Kanban pages={[]} user={{ name: "Lena Hoff", email: "lena@presets.example" }} workspaces={workspaces} project="Catalog" current="#catalog" today="2027-01-14" people={["Lena Hoff"]} tasks={[cover]} onSave={async () => {}} {...props} />
    <Toaster />
  </>
);
const moveToReview = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Actions for Cover" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Move to Review" }));
};

test("saves the task in its new column", async () => {
  const onSave = vi.fn(async () => {});
  render(page({ onSave }));
  expect(screen.getByText("2 days late")).toBeTruthy();
  await moveToReview();
  await waitFor(() => expect(onSave).toHaveBeenCalledExactlyOnceWith("cover", { ...cover, column: "review" }, undefined));
});

test("says when a move is not saved, and keeps it", async () => {
  const { container } = render(page({ onSave: () => { throw new Error("no"); } }));
  await moveToReview();
  expect((await screen.findAllByText("“Cover” is not saved")).length).toBeTruthy();
  expect(container.querySelector("[data-list=review]")?.textContent).toContain("Cover");
});

test("without tasks it is loading, and then shows them", () => {
  const { container, rerender } = render(page({ tasks: undefined }));
  expect(container.querySelector("[aria-busy=true]")).toBeTruthy();
  rerender(page({ tasks: undefined, onRetry: () => {} }));
  expect(screen.getByText("The tasks did not load")).toBeTruthy();
  rerender(page({}));
  expect(screen.getByText("Cover")).toBeTruthy();
});

test("leaving the page right after a change still saves it, and does not crash when that throws", async () => {
  const onSave = vi.fn(() => { throw new Error("no"); });
  const { unmount } = render(page({ onSave }));
  await moveToReview();
  act(() => unmount());
  expect(onSave).toHaveBeenCalledTimes(1);
});
