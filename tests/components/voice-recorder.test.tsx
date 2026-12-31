import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { VoiceRecorder } from "@/components/presets/voice-recorder";
import { shorten } from "@/components/presets/voice-recorder-sound";
import Basic from "@/registry/examples/voice-recorder/basic";
import Blocked from "@/registry/examples/voice-recorder/blocked";
import Failed from "@/registry/examples/voice-recorder/failed";

const sound = new Blob(["la"], { type: "audio/webm" });
const voice = () => ({ level: () => 0.5, pause: vi.fn(async () => sound), resume: vi.fn(), stop: vi.fn(async () => sound), cancel: vi.fn() });
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  URL.createObjectURL = () => "blob:sound";
  URL.revokeObjectURL = () => {};
  HTMLMediaElement.prototype.pause = () => {};
});

test("pauses, goes on and sends", async () => {
  const opened = voice();
  const onSend = vi.fn();
  render(<VoiceRecorder source={async () => opened} onSend={onSend} />);
  await press("Record a voice note");
  await press("Pause");
  expect(await screen.findByRole("button", { name: "Play your recording" })).toBeTruthy();
  await press("Go on recording");
  expect(opened.resume).toHaveBeenCalledOnce();
  await press("Pause");
  await press("Send");
  await waitFor(() => expect(onSend).toHaveBeenCalledOnce());
  expect(onSend.mock.calls[0][0].audio).toBe(sound);
  expect(opened.stop).toHaveBeenCalledOnce();
  expect(await screen.findByRole("button", { name: "Record a voice note" })).toBeTruthy();
});

test("a note that was not sent stays, and can be sent again", async () => {
  const onSend = vi.fn().mockRejectedValueOnce(new Error("No connection"));
  render(<VoiceRecorder source={async () => voice()} onSend={onSend} />);
  await press("Record a voice note");
  await press("Pause");
  await press("Send");
  expect((await screen.findByRole("alert")).textContent).toContain("still here");
  await press("Try again");
  await waitFor(() => expect(onSend).toHaveBeenCalledTimes(2));
  expect(onSend.mock.calls[1][0].audio).toBe(sound);
});

test("a note that was thrown away can come back", async () => {
  const opened = voice();
  render(<VoiceRecorder source={async () => opened} onSend={() => {}} />);
  await press("Record a voice note");
  await press("Throw away");
  expect(opened.stop).toHaveBeenCalledOnce();
  await userEvent.click(await screen.findByRole("button", { name: "Bring it back" }));
  expect(screen.getByRole("button", { name: "Play your recording" })).toBeTruthy();
});

test("a refused microphone is said in words, and leaving lets go of an open one", async () => {
  const { unmount } = render(<Blocked />);
  await userEvent.click(screen.getByRole("button"));
  expect((await screen.findByRole("alert")).textContent).toContain("The microphone is blocked");
  unmount();
  const opened = voice();
  const second = render(<VoiceRecorder source={async () => opened} onSend={() => {}} />);
  await press("Record a voice note");
  second.unmount();
  expect(opened.cancel).toHaveBeenCalledOnce();
});

test("shortens the levels, and the examples render", () => {
  expect(shorten([0.1, 0.4, 0.2, 0.8], 2)).toEqual([0.5, 1]);
  expect(shorten([], 2)).toEqual([]);
  render(<><Basic /><Failed /></>);
  expect(screen.getByRole("button", { name: "Record an answer" })).toBeTruthy();
});
