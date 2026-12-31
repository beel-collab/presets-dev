import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { type Prompt, PromptInput, PromptToggle } from "@/components/presets/prompt-input";

const offer = new File(["text"], "offer.pdf", { type: "application/pdf" });

test("files that were there from the start are sent, and can be removed", async () => {
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:kitchen");
  const onSend = vi.fn<(prompt: Prompt) => void>();
  const photo = new File(["x"], "kitchen.png", { type: "image/png" });
  render(<PromptInput defaultFiles={[offer, photo]} onSend={onSend} />);
  expect(screen.getByRole("img", { name: "kitchen.png" }).getAttribute("src")).toMatch(/^blob:/);
  await userEvent.click(screen.getByRole("button", { name: "Remove kitchen.png" }));
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(onSend.mock.calls[0][0].files).toEqual([offer]);
  expect(screen.queryByRole("button", { name: "Remove offer.pdf" })).toBeNull();
});

test("a toggle does not send the message", async () => {
  const onSend = vi.fn();
  const onPressedChange = vi.fn();
  render(
    <PromptInput defaultValue="Hello" onSend={onSend}>
      <PromptToggle onPressedChange={onPressedChange}>Web</PromptToggle>
    </PromptInput>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Web", pressed: false }));
  expect(screen.getByRole("button", { name: "Web", pressed: true })).toBeTruthy();
  expect(onPressedChange.mock.calls[0][0]).toBe(true);
  expect(onSend).not.toHaveBeenCalled();
});
