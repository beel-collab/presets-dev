import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ProjectBoard, type ProjectBoardProps } from "@/components/presets/project-board";
import type { Project } from "@/components/presets/project-board-state";
import { Toaster } from "@/components/presets/toast";

const park: Project = { id: "park", name: "Park", client: "City", lead: "Tom Quill", milestones: [{ id: "a", name: "Permit", due: "2027-03-01", done: false }], updates: [] };
const page = (props: Partial<ProjectBoardProps>) => (
  <>
    <ProjectBoard today="2027-03-17" me="Lena Hoff" leads={["Lena Hoff"]} projects={[park]} onSave={async () => {}} {...props} />
    <Toaster />
  </>
);

test("sends the whole project with the update people wrote", async () => {
  const onSave = vi.fn(async () => {});
  render(page({ onSave }));
  await userEvent.click(screen.getByRole("button", { name: "Park" }));
  await userEvent.type(await screen.findByLabelText("New update"), "All good");
  await userEvent.click(screen.getByRole("button", { name: "Post update" }));
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
  expect(onSave).toHaveBeenCalledWith("park", { ...park, updates: [expect.objectContaining({ person: "Lena Hoff", date: "2027-03-17", text: "All good" })] });
});

test("says when a change is not saved, and keeps it", async () => {
  render(page({ onSave: () => { throw new Error("no"); } }));
  await userEvent.click(screen.getByRole("button", { name: "Park" }));
  await userEvent.type(await screen.findByLabelText("Client"), "!");
  expect((await screen.findAllByText("“Park” is not saved")).length).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>("Client").value).toBe("City!");
});

test("without projects it is loading, and then shows them", () => {
  const { rerender } = render(page({ projects: undefined }));
  expect(screen.queryByText("No projects yet")).toBeNull();
  rerender(page({ projects: undefined, onRetry: () => {} }));
  expect(screen.getByText("The projects did not load")).toBeTruthy();
  rerender(page({}));
  expect(screen.getByRole("button", { name: "Park" })).toBeTruthy();
});

test("a project stays in the list when its lead is not in the team anymore", async () => {
  render(page({}));
  await userEvent.click(screen.getByRole("combobox", { name: "Group" }));
  await userEvent.click(await screen.findByRole("option", { name: "Lead" }));
  expect(within(await screen.findByRole("region", { name: "Tom Quill" })).getByText("Park")).toBeTruthy();
});
