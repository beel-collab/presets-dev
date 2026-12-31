import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { EmojiPicker } from "@/components/presets/emoji-picker";

beforeEach(() => localStorage.clear());

// Looking for roles in almost 2,000 emoji is slow, so this reads the page directly.
const often = () => [...document.querySelectorAll("[data-group=recent] [role=option]")].map((option) => option.textContent);
const loaded = () => vi.waitFor(() => expect(document.querySelector("[data-group=smileys]")).not.toBeNull(), 5000);

test("common ones fill the top until people have used their own", async () => {
  localStorage.setItem("recent-emoji", "🥐 👍");
  render(<EmojiPicker onPick={() => {}} suggested={["👍", "🎉"]} />);
  await loaded();
  expect(often()).toEqual(["🥐", "👍", "🎉"]);
});

test("no group without suggestions and without own ones", async () => {
  render(<EmojiPicker onPick={() => {}} suggested={[]} />);
  await loaded();
  expect(often()).toEqual([]);
});

test("the bar names the marked emoji", async () => {
  const onPick = vi.fn();
  render(<EmojiPicker onPick={onPick} />);
  await loaded();
  expect(screen.getByText("Pick one, or type a word")).toBeTruthy();
  await userEvent.type(screen.getByRole("combobox"), "croissant");
  expect(screen.getByText("croissant")).toBeTruthy();
  await userEvent.keyboard("{Enter}");
  expect(onPick).toHaveBeenCalledWith({ emoji: "🥐", name: "croissant" });
});
