import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { HelpCenter } from "@/components/presets/help-center";

const usual = {
  company: "Own Boats",
  articles: [{ id: "skip", topic: "Deliveries", title: "Skip a delivery", answer: "Press Skip.", updated: "March 1, 2027", keywords: "pause", sections: [{ title: "One bag", text: "Press it." }] }],
  topics: [{ name: "Deliveries", tint: "", icon: "" }],
  contact: { email: "help@presets.example", phone: "+1 555 010 0142", hours: "Always", speed: "We answer today." },
  people: ["Owen Adams"],
};

async function fill() {
  await userEvent.type(screen.getByRole("textbox", { name: "Your question" }), "Where is it?");
  await userEvent.type(screen.getByRole("textbox", { name: "Your email" }), "lena@presets.example");
  await userEvent.click(screen.getByRole("button", { name: "Send question" }));
}

test("sends the question once, and says thanks only after the server has it", async () => {
  let finish = () => {};
  const onSend = vi.fn((_: { email: string; text: string }) => new Promise<void>((resolve) => (finish = resolve)));
  render(<HelpCenter {...usual} onSend={onSend} />);
  await fill();
  await userEvent.type(screen.getByRole("textbox", { name: "Your email" }), "{Enter}");
  expect(onSend).toHaveBeenCalledExactlyOnceWith({ email: "lena@presets.example", text: "Where is it?" });
  expect(screen.queryByText("We have your question")).toBeNull();
  finish();
  expect(await screen.findByText("We have your question")).toBeTruthy();
});

test("when it was not sent, it says so and keeps the text", async () => {
  render(
    <HelpCenter
      {...usual}
      onSend={() => {
        throw new Error("no");
      }}
    />,
  );
  await fill();
  expect(await screen.findByText(/It was not sent/)).toBeTruthy();
  expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Your question" }).value).toBe("Where is it?");
});

test("asks if an article helped only when somebody saves it", async () => {
  const { rerender } = render(<HelpCenter {...usual} onSend={vi.fn()} />);
  expect(screen.queryByText("Did this help?")).toBeNull();
  const onFeedback = vi.fn().mockResolvedValue(undefined);
  rerender(<HelpCenter {...usual} onSend={vi.fn()} onFeedback={onFeedback} />);
  await userEvent.click(screen.getByRole("button", { name: /^Good/, hidden: true }));
  expect(onFeedback).toHaveBeenCalledExactlyOnceWith("skip", expect.objectContaining({ rating: "good" }));
});
