import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { VoiceMode } from "@/components/presets/voice-mode";
import Basic from "@/registry/examples/voice-mode/basic";
import Microphone from "@/registry/examples/voice-mode/microphone";
import States from "@/registry/examples/voice-mode/states";

const usual = { level: () => 0, turns: [], muted: false, onMutedChange: vi.fn(), onInterrupt: vi.fn(), onEnd: vi.fn() };
const status = () => screen.getByRole("status").textContent;

test("can only be interrupted while it speaks", async () => {
  const { rerender } = render(<VoiceMode {...usual} state="listening" />);
  await userEvent.click(screen.getByRole("button", { name: "Interrupt" }));
  expect(usual.onInterrupt).not.toHaveBeenCalled();
  rerender(<VoiceMode {...usual} state="speaking" />);
  expect(status()).toBe("Speaking");
  await userEvent.click(screen.getByRole("button", { name: "Interrupt" }));
  expect(usual.onInterrupt).toHaveBeenCalledOnce();
});

test("after an interruption only the words that were spoken stay", () => {
  const turn = { id: "1", from: "ai" as const, text: "The train leaves at noon", spoken: 9 };
  const { rerender } = render(<VoiceMode {...usual} state="speaking" turns={[turn]} />);
  expect(screen.getByRole("log").textContent).toContain("The train leaves at noon");
  rerender(<VoiceMode {...usual} state="listening" turns={[{ ...turn, interrupted: true }]} />);
  expect(screen.getByRole("log").textContent).toBe("AI: The train …");
});

test("tells people who talk while they are muted", async () => {
  render(<VoiceMode {...usual} state="listening" muted level={() => 0.8} />);
  expect(status()).toBe("You are muted");
  expect(await screen.findByText("You are muted, so nobody hears you")).toBeTruthy();
});

test("a lost connection is said, also without captions", async () => {
  const onRetry = vi.fn();
  render(<VoiceMode {...usual} state="failed" defaultCaptions={false} onRetry={onRetry} />);
  expect(screen.getByRole("alert").textContent).toContain("The connection was lost");
  await userEvent.click(screen.getByRole("button", { name: "Connect again" }));
  expect(onRetry).toHaveBeenCalledOnce();
});

test("the examples open", () => {
  render(<><Basic /><States /><Microphone /></>);
  expect(screen.getByText("Try it with your microphone")).toBeTruthy();
});
