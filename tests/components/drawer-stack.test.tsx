import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { DrawerStack, DrawerStackLink, useDrawerStack } from "@/components/presets/drawer-stack";

function Save() {
  const { back } = useDrawerStack();
  return <button onClick={back}>Save</button>;
}

function setup() {
  const onOpenChange = vi.fn();
  render(
    <DrawerStack
      trigger={<button>Settings</button>}
      start="first"
      onOpenChange={onOpenChange}
      pages={{
        first: { title: "First", content: <DrawerStackLink to="second">People</DrawerStackLink> },
        second: { title: "Second", content: <DrawerStackLink to="third">Owen Adams</DrawerStackLink> },
        third: { title: "Third", content: <Save /> },
      }}
    />,
  );
  return onOpenChange;
}
const press = async (name: string) => userEvent.click(await screen.findByRole("button", { name }));
const front = (name: string) => vi.waitFor(() => expect(screen.getAllByRole("dialog").map((one) => one.querySelector("h2")?.textContent)).toEqual([name]));

test("goes in one page at a time and back the same way", async () => {
  const onOpenChange = setup();
  await press("Settings");
  await press("People");
  await press("Owen Adams");
  await front("Third");
  await press("Save");
  await front("Second");
  await userEvent.keyboard("{Escape}");
  await front("First");
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
});

test("the X closes every page, and it starts at the first one again", async () => {
  setup();
  await press("Settings");
  await press("People");
  await front("Second");
  await press("Close");
  await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await press("Settings");
  await front("First");
});
