import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AudioPlayer } from "@/components/presets/audio-player";
import { AudioPlayerList } from "@/components/presets/audio-player-list";
import { writeTime } from "@/components/presets/audio-player-sound";
import Basic from "@/registry/examples/audio-player/basic";
import List from "@/registry/examples/audio-player/list";
import Long from "@/registry/examples/audio-player/long";
import Notes from "@/registry/examples/audio-player/notes";

beforeEach(() => {
  URL.createObjectURL = () => "blob:sound";
  URL.revokeObjectURL = () => {};
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(async function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event("play"));
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event("pause"));
  });
});
afterEach(() => vi.restoreAllMocks());

const peaks = [0.2, 1, 0.5];

test("starting one sound stops the one before", () => {
  render(<><AudioPlayer src="/a.mp3" title="One" peaks={peaks} seconds={60} /><AudioPlayer src="/b.mp3" title="Two" peaks={peaks} seconds={60} /></>);
  fireEvent.click(screen.getByRole("button", { name: "Play One" }));
  expect(screen.getByRole("button", { name: "Pause One" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Play Two" }));
  expect(screen.getByRole("button", { name: "Play One" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Pause Two" })).toBeTruthy();
});

test("the keys move through the sound", () => {
  render(<AudioPlayer src="/a.mp3" title="Talk" peaks={peaks} seconds={60} />);
  const slider = screen.getByRole("slider", { name: "Place in Talk" });
  fireEvent.keyDown(slider, { key: "ArrowRight" });
  fireEvent.keyDown(slider, { key: "PageUp" });
  expect(slider.getAttribute("aria-valuetext")).toBe("0:35 of 1:00");
  fireEvent.keyDown(slider, { key: "Home" });
  expect(slider.getAttribute("aria-valuetext")).toBe("0:00 of 1:00");
});

test("a file that does not load says so, and can be tried again", () => {
  const { container } = render(<AudioPlayer src="/a.mp3" title="Talk" peaks={peaks} seconds={60} />);
  fireEvent.error(container.querySelector("audio")!);
  expect(screen.getByRole("alert").textContent).toContain("did not load");
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.queryByRole("alert")).toBeNull();
});

test("in a list, the next track plays by itself, and the last one stops", () => {
  const tracks = ["One", "Two"].map((title) => ({ id: title, title, src: `/${title}.mp3`, peaks, seconds: 60 }));
  const onValueChange = vi.fn();
  const { container } = render(<AudioPlayerList title="Songs" tracks={tracks} onValueChange={onValueChange} />);
  const audio = container.querySelector("audio")!;
  const play = vi.mocked(HTMLMediaElement.prototype.play);
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  expect(play).toHaveBeenCalledTimes(1);
  fireEvent.ended(audio);
  expect(onValueChange).toHaveBeenLastCalledWith("Two");
  expect(audio.src).toContain("/Two.mp3");
  expect(play).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("status").textContent).toBe("Now playing Two");
  expect(screen.getByRole("button", { name: "Next track" }).getAttribute("aria-disabled")).toBe("true");
  fireEvent.ended(audio);
  expect(play).toHaveBeenCalledTimes(2);
});

test("a press on a track plays it, and does not when only stepping while paused", () => {
  const tracks = ["One", "Two", "Three"].map((title) => ({ id: title, title, src: `/${title}.mp3`, peaks, seconds: 60 }));
  render(<AudioPlayerList title="Songs" tracks={tracks} />);
  const play = vi.mocked(HTMLMediaElement.prototype.play);
  fireEvent.click(screen.getByRole("button", { name: "Next track" }));
  expect(screen.getByRole("heading").textContent).toBe("Two");
  expect(play).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /Three/ }));
  expect(play).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: /Three/ }).getAttribute("aria-current")).toBe("true");
});

test("writes times", () => {
  expect([0, 7.2, 760, 3725].map(writeTime)).toEqual(["0:00", "0:07", "12:40", "1:02:05"]);
});

test("the examples render", () => {
  render(<><List /><Basic /><Notes /><Long /></>);
  expect(screen.getAllByRole("slider")).toHaveLength(6);
});
