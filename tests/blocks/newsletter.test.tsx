import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { type Answer, Newsletter, type NewsletterProps } from "@/components/presets/newsletter";
import type { Topic } from "@/components/presets/newsletter-letter";

const topics: Topic[] = [
  { id: "season", label: "Ripe now", tint: "green", icon: "M4 4h16" },
  { id: "farm", label: "Farm news", tint: "blue", icon: "M4 4h16" },
];
const issue = { name: "No. 48", date: "December 20", greeting: "Hello.", from: "Mira", parts: { season: { title: "Leeks", text: ["Cut them thin."], minutes: 1 } } };
const rhythms: NewsletterProps["rhythms"] = [
  { id: "weekly", label: "Weekly", next: "December 27", issue },
  { id: "monthly", label: "Monthly", next: "January 3", issue },
];
const usual = { title: "What grows now", topics, rhythms, email: "lena@presets.example" };
const send = () => userEvent.click(screen.getByRole("button", { name: "Get the letter" }));

test("asks for what people chose, and says it was sent only after the server did", async () => {
  let finish: (answer: Answer) => void = () => {};
  const onSubscribe = vi.fn(() => new Promise<Answer>((resolve) => (finish = resolve)));
  render(<Newsletter {...usual} onSubscribe={onSubscribe} />);
  await userEvent.click(screen.getByRole("button", { name: "Farm news" }));
  await userEvent.click(screen.getByRole("radio", { name: "Monthly" }));
  await send();
  expect(onSubscribe).toHaveBeenCalledExactlyOnceWith({ email: "lena@presets.example", topics: ["season"], rhythm: "monthly" });
  expect(screen.queryByText("Check your inbox")).toBeNull();
  finish("sent");
  expect(await screen.findByText("Check your inbox")).toBeTruthy();
});

test("says when it did not work, and keeps the address", async () => {
  render(<Newsletter {...usual} onSubscribe={() => Promise.reject(new Error("no"))} />);
  await send();
  expect(await screen.findByText(/^That did not work/)).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>("Email").value).toBe("lena@presets.example");
});

test("a letter without one of the topics still opens", () => {
  render(<Newsletter {...usual} onSubscribe={async () => "sent"} />);
  expect(screen.getByText("Leeks")).toBeTruthy();
  expect(screen.getByText(/, 1 min read/)).toBeTruthy();
});
