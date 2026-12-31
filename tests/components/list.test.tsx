import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { List, ListItem } from "@/components/presets/list";

test("a row is a link, a button or plain text", () => {
  render(
    <List label="Rooms">
      <ListItem title="Attic" href="/attic" current />
      <ListItem title="Cellar" onClick={() => {}} />
      <ListItem title="Garden" description="Behind the house" />
    </List>,
  );
  expect(screen.getByRole("list", { name: "Rooms" }).children).toHaveLength(3);
  expect(screen.getByRole("link", { name: "Attic", current: true }).getAttribute("href")).toBe("/attic");
  expect(screen.getAllByRole("button").map((one) => one.textContent)).toEqual(["Cellar"]);
});

test("the button at the end is not part of the link", async () => {
  const onAsk = vi.fn();
  render(
    <List label="Rooms">
      <ListItem title="Attic" href="#attic" end={<button onClick={onAsk}>Ask</button>} />
    </List>,
  );
  expect(screen.getByRole("link").contains(screen.getByRole("button"))).toBe(false);
  await userEvent.click(screen.getByRole("button", { name: "Ask" }));
  expect(onAsk).toHaveBeenCalledOnce();
  expect(location.hash).toBe("");
});

test("a row that is off cannot be pressed", async () => {
  const onClick = vi.fn();
  render(
    <List label="Rooms">
      <ListItem title="Attic" onClick={onClick} disabled />
      <ListItem title="Cellar" href="#cellar" disabled />
    </List>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Attic" }));
  expect(onClick).not.toHaveBeenCalled();
  expect(screen.queryByRole("link")).toBeNull();
});
