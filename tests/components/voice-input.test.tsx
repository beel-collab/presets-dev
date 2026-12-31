import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { VoiceInput } from "@/components/presets/voice-input";

const voice = () => ({ level: () => 0.5, stop: vi.fn(async () => undefined), cancel: vi.fn() });

test("shows the live words and hands them over", async () => {
  const onAccept = vi.fn();
  const own = { onAccept, source: async () => voice() };
  const { rerender } = render(<VoiceInput {...own} words="" />);
  await userEvent.click(screen.getByRole("button", { name: "Speak" }));
  const words = await screen.findByRole("group", { name: "Words so far" });
  expect(words.textContent).toContain("Listening");
  rerender(<VoiceInput {...own} words="Call the" unsureWords="land" />);
  expect(words.textContent).toBe("Call the land");
  await userEvent.click(screen.getByRole("button", { name: "Use text" }));
  await waitFor(() => expect(onAccept).toHaveBeenCalledOnce());
  expect(onAccept.mock.calls[0][0].words).toBe("Call the land");
});

test("without words it stays a recording", async () => {
  render(<VoiceInput onAccept={() => {}} source={async () => voice()} />);
  await userEvent.click(screen.getByRole("button", { name: "Speak" }));
  const accept = await screen.findByRole("button", { name: "Use recording" });
  expect(document.activeElement).toBe(accept);
  expect(screen.queryByRole("group", { name: "Words so far" })).toBeNull();
});

test("autoStart records without taking the focus, and lets go when it leaves", async () => {
  const opened = voice();
  const { unmount } = render(<VoiceInput autoStart onAccept={() => {}} source={async () => opened} />);
  expect(await screen.findByRole("button", { name: "Use recording" })).toBeTruthy();
  expect(document.activeElement).toBe(document.body);
  unmount();
  expect(opened.cancel).toHaveBeenCalled();
});

test("a microphone that opens after people left is closed again", async () => {
  const opened = voice();
  let open: (voice: typeof opened) => void = () => {};
  const source = () => new Promise<typeof opened>((resolve) => (open = resolve));
  const { unmount } = render(<VoiceInput onAccept={() => {}} source={source} />);
  await userEvent.click(screen.getByRole("button", { name: "Speak" }));
  unmount();
  open(opened);
  await waitFor(() => expect(opened.cancel).toHaveBeenCalledOnce());
});

test("the time runs on while words come in, and ends at maxSeconds", async () => {
  vi.useFakeTimers();
  try {
    const onAccept = vi.fn();
    const own = { autoStart: true, maxSeconds: 3, source: async () => voice() };
    const { rerender } = render(<VoiceInput {...own} onAccept={() => {}} words="" />);
    await act(() => vi.advanceTimersByTimeAsync(0));
    for (let index = 0; index < 6; index++) {
      rerender(<VoiceInput {...own} onAccept={(recording) => onAccept(recording)} words={`word ${index}`} />);
      await act(() => vi.advanceTimersByTimeAsync(400));
    }
    expect(screen.getByRole("timer").textContent).toBe("0:02");
    await act(() => vi.advanceTimersByTimeAsync(700));
    expect(onAccept.mock.calls[0][0].words).toBe("word 5");
  } finally {
    vi.useRealTimers();
  }
});
