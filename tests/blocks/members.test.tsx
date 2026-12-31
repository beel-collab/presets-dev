import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Members } from "@/components/presets/members";
import type { Member } from "@/components/presets/members-row";

// jsdom moves nothing. Undo stays there.
Element.prototype.animate = () => ({ cancel() {}, pause() {}, play() {} }) as unknown as Animation;

const people: Member[] = [
  { id: "1", name: "Lena Hoff", email: "lena@presets.example", role: "Owner", since: "2024-03-04", you: true },
  { id: "2", name: "Owen Adams", email: "owen@presets.example", role: "Admin", since: "2024-05-21" },
];
const role = (name: string) => screen.getByRole("combobox", { name: `Role of ${name}` });

async function choose(name: string, next: RegExp) {
  await userEvent.click(role(name));
  await userEvent.click(await screen.findByRole("option", { name: next }));
}
async function remove(name: string) {
  await userEvent.click(screen.getByRole("button", { name: `Actions for ${name}` }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Remove from workspace" }));
}

test("invites somebody, and says so when the invite failed", async () => {
  const onChange = vi.fn(() => Promise.reject(new Error("no")));
  render(<Members people={people} onChange={onChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Invite member" }));
  await userEvent.type(await screen.findByLabelText("Email"), "nina@presets.example{Enter}");
  expect(await screen.findByText(/Not sent/)).toBeTruthy();
  expect(onChange).toHaveBeenCalledExactlyOnceWith({ type: "invite", member: expect.objectContaining({ email: "nina@presets.example", role: "Member" }) });
});

test("goes back to the role the server has, also after two quick changes", async () => {
  const onChange = vi.fn(async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    throw new Error("no");
  });
  render(<Members people={people} onChange={onChange} />);
  await choose("Owen Adams", /^Member/);
  await choose("Owen Adams", /^Guest/);
  await vi.waitFor(() => expect(onChange).toHaveBeenCalledTimes(2), 2000);
  await vi.waitFor(() => expect(role("Owen Adams").textContent).toContain("Admin"), 2000);
  expect(screen.getByText(/didn’t save/)).toBeTruthy();
});

test("undo waits until the person was removed, and stays when the new list comes", async () => {
  let finish = () => {};
  const onChange = vi.fn((change: { type: string }) => new Promise<void>((resolve) => (finish = change.type === "remove" ? resolve : finish)));
  const { rerender } = render(<Members people={people} onChange={onChange} />);
  await remove("Owen Adams");
  rerender(<Members people={people.slice(0, 1)} onChange={onChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Undo" }));
  expect(onChange).toHaveBeenCalledTimes(1);
  finish();
  await vi.waitFor(() => expect(onChange).toHaveBeenLastCalledWith({ type: "restore", member: people[1] }));
  expect(role("Owen Adams")).toBeTruthy();
});

test("without people it shows gray shapes, and with none it says so", () => {
  const { rerender } = render(<Members onChange={vi.fn()} />);
  expect(screen.getByText("Loading members")).toBeTruthy();
  rerender(<Members people={[]} onChange={vi.fn()} />);
  expect(screen.getByText("No members yet")).toBeTruthy();
});

test("an agent stands in its own group, has no email, and its logo does not break anything", async () => {
  // Made inside a component, the logo points back to it. Comparing two lists must not follow that.
  const Page = () => <Members people={[...people, { id: "3", name: "Claude Code", email: "", role: "Member", since: "2025-10-08", agent: { icon: <svg />, about: "Fixes bugs" } }]} onChange={async () => {}} />;
  const { rerender } = render(<Page />);
  rerender(<Page />);
  expect(screen.getByRole("region", { name: "Agents" }).textContent).toContain("Fixes bugs");
  expect(screen.getByText("2 members, 1 agent")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Actions for Claude Code" }));
  expect(await screen.findByRole("menuitem", { name: "Remove from workspace" })).toBeTruthy();
  expect(screen.queryByRole("menuitem", { name: "Send email" })).toBeNull();
});
