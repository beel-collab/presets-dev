import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { CoverFlow } from "@/components/presets/cover-flow";
import Basic from "@/registry/examples/cover-flow/basic";
import Square from "@/registry/examples/cover-flow/square";

const items = ["One", "Two", "Three"].map((title) => ({ id: title, title, picture: <img src="x.jpg" alt={`Picture ${title}`} /> }));
const said = () => screen.getByRole("status").textContent;

test("keys, arrows and a press on the side change the picture in front", () => {
  const change = vi.fn();
  render(<CoverFlow label="Things" items={items} onIndexChange={change} />);
  const row = screen.getByRole("group", { name: "Pictures" });
  expect(said()).toBe("One, 1 of 3");
  expect(screen.getByRole("button", { name: "Previous picture" }).getAttribute("aria-disabled")).toBe("true");
  fireEvent.keyDown(row, { key: "ArrowRight" });
  expect(said()).toBe("Two, 2 of 3");
  fireEvent.click(screen.getByAltText("Picture Three"));
  expect(said()).toBe("Three, 3 of 3");
  fireEvent.keyDown(row, { key: "ArrowRight" });
  expect(change.mock.calls).toEqual([[1], [2]]);
  fireEvent.keyDown(row, { key: "Home" });
  expect(said()).toBe("One, 1 of 3");
});

test("a link in the front picture works, one at the side only comes forward", () => {
  const follow = vi.fn((event: React.MouseEvent) => event.preventDefault());
  render(<CoverFlow label="Things" items={items.slice(0, 2).map((item) => ({ ...item, picture: <a href="#x" onClick={follow}>{item.id}</a> }))} />);
  fireEvent.click(screen.getByRole("link", { name: "Two" }));
  expect(follow).not.toHaveBeenCalled();
  expect(said()).toBe("Two, 2 of 2");
  fireEvent.click(screen.getByRole("link", { name: "Two" }));
  expect(follow).toHaveBeenCalledOnce();
});

test("a shorter list, one picture, and none", () => {
  const { container, rerender } = render(<CoverFlow label="Things" items={items} defaultIndex={2} />);
  rerender(<CoverFlow label="Things" items={items.slice(0, 1)} />);
  expect(said()).toBe("One, 1 of 1");
  expect(screen.queryByRole("button")).toBeNull();
  rerender(<CoverFlow label="Things" items={[]} />);
  expect(container.querySelector("section")).toBeNull();
});

test("the examples render", () => {
  render(<><Basic /><Square /></>);
  expect(screen.getAllByRole("img").length).toBe(10);
});
