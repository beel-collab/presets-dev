import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Spoiler } from "@/components/presets/spoiler";

/** Each word has its own cover, so this is the box around all of them. */
const box = () => screen.getByText("brother").parentElement!.parentElement!;
const secret = () => box().getAttribute("aria-hidden");

test("words are hidden until Enter, and then they have the focus", () => {
  render(
    <p>
      It was <Spoiler label="Show the ending">the brother</Spoiler>.
    </p>,
  );
  expect(secret()).toBe("true");
  expect(box().textContent).toBe("the brother");
  expect(screen.getByText("brother").className).toContain("invisible");
  fireEvent.keyDown(screen.getByRole("button", { name: "Show the ending" }), { key: "Enter" });
  expect(secret()).toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
  expect(document.activeElement).toBe(box());
  expect(screen.getByText("brother").className).not.toContain("invisible");
});

test("a picture is not there for screen readers until people press", () => {
  render(
    <Spoiler block label="Show the picture">
      <svg role="img" aria-label="A cabin at night" />
    </Spoiler>,
  );
  expect(screen.queryByRole("img")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Show the picture" }));
  expect(screen.getByRole("img", { name: "A cabin at night" })).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});

test("with open from outside, it only asks", () => {
  const onOpenChange = vi.fn();
  const draw = (open: boolean) => (
    <Spoiler label="Show" open={open} onOpenChange={onOpenChange}>
      the brother
    </Spoiler>
  );
  const { rerender } = render(draw(false));
  fireEvent.click(screen.getByRole("button"));
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(secret()).toBe("true");
  rerender(draw(true));
  expect(secret()).toBeNull();
  rerender(draw(false));
  expect(secret()).toBe("true");
});
