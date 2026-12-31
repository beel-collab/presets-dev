import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AgentTeam, type AgentTeamData } from "@/components/presets/agent-team";

const team: AgentTeamData = {
  id: "t",
  job: "Make an offer",
  title: "Offer",
  state: "running",
  helpers: [
    { id: "rental", name: "Rental", brief: "Find a tent", state: "asking", ask: { id: "q", kind: "question", question: "Which tent?", options: [{ label: "Round tent" }] } },
    { id: "staff", name: "Staff", brief: "Find people", state: "failed", now: "The calendar did not answer" },
  ],
};
const no = () => Promise.reject(new Error("no"));
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 450)));

test("sends the answer with the helper that asked", async () => {
  const onAnswer = vi.fn(async () => {});
  render(<AgentTeam team={team} onAnswer={onAnswer} />);
  await settle();
  await userEvent.click(screen.getByRole("button", { name: /Round tent/ }));
  expect(onAnswer).toHaveBeenCalledExactlyOnceWith("rental", { text: "Round tent" });
});

test("the result fills with the parts, and a helper says what it waits for", () => {
  const done: AgentTeamData = { ...team, helpers: [{ id: "a", name: "Cause", agent: "Codex", brief: "Look", state: "done", part: "It was the tax rate." }, { id: "b", name: "Load test", brief: "Measure", state: "running" }, { id: "c", name: "Review", brief: "Read", needs: ["a", "b"], state: "waiting" }] };
  render(<AgentTeam team={done} onAnswer={no} />);
  expect(screen.getByText("1 of 3 parts are here")).toBeTruthy();
  expect(screen.getByText("It was the tax rate.")).toBeTruthy();
  expect(screen.getByText("Waits for Load test")).toBeTruthy();
});

test("says when an answer was not sent, and keeps the question open", async () => {
  render(<AgentTeam team={team} onAnswer={no} />);
  await settle();
  await userEvent.click(screen.getByRole("button", { name: /Round tent/ }));
  expect(await screen.findByText("Your answer was not sent. Try again.")).toBeTruthy();
  expect(screen.getByRole("button", { name: /^Rental/ }).getAttribute("aria-expanded")).toBe("true");
});

test("says when a helper did not start again, or the team did not stop", async () => {
  render(<AgentTeam team={team} onAnswer={no} onRestart={no} onStop={no} />);
  await userEvent.click(screen.getByRole("button", { name: /^Start again/ }));
  expect(await screen.findByText("Staff did not start again. Try again.")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: /Stop/ }));
  expect(await screen.findByText("It was not stopped. Try again.")).toBeTruthy();
});
