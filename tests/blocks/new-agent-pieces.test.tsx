import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AgentConsole, type AgentConsoleData } from "@/components/presets/agent-console";
import { AgentHandoffs, type HandoffStop } from "@/components/presets/agent-handoffs";
import { type AlertRule, AlertRules, findAlerts } from "@/components/presets/alert-rules";
import { EnrichColumn, type EnrichValue } from "@/components/presets/enrich-column";
import { ModelRace, type RaceAnswer } from "@/components/presets/model-race";
import { PromoCode, type PromoDiscount } from "@/components/presets/promo-code";

const button = (name: string | RegExp) => screen.getByRole("button", { name });

test("a discount code: a wrong one says why, a right one becomes a ticket, and it can go again", async () => {
  const onValueChange = vi.fn();
  const onApply = vi.fn(async (code: string): Promise<PromoDiscount> => {
    if (code !== "TEAM20") throw new Error("This code is over.");
    return { code, label: "20% off" };
  });
  render(<PromoCode onApply={onApply} onValueChange={onValueChange} />);
  await userEvent.click(button("Add a discount code"));
  const field = screen.getByLabelText("Discount code");
  expect(document.activeElement).toBe(field);
  await userEvent.type(field, "{Enter}");
  expect(onApply).not.toHaveBeenCalled();
  await userEvent.type(field, " OLD {Enter}");
  expect(onApply.mock.lastCall?.[0]).toBe("OLD");
  await waitFor(() => expect(screen.getByLabelText("Discount code").getAttribute("aria-invalid")).toBe("true"));
  expect(screen.getAllByText("This code is over.").length).toBeGreaterThan(0);
  expect(document.activeElement).toBe(screen.getByLabelText("Discount code"));
  await userEvent.clear(screen.getByLabelText("Discount code"));
  await userEvent.type(screen.getByLabelText("Discount code"), "TEAM20{Enter}");
  await waitFor(() => expect(document.activeElement).toBe(button("Remove TEAM20")));
  expect(onValueChange).toHaveBeenLastCalledWith({ code: "TEAM20", label: "20% off" });
  await userEvent.click(button("Remove TEAM20"));
  await waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith(null));
  expect(document.activeElement).toBe(screen.getByLabelText("Discount code"));
});

test("a discount that cannot be removed stays", async () => {
  render(<PromoCode onApply={vi.fn()} defaultValue={{ code: "SCHOOL", label: "Free" }} onRemove={() => Promise.reject(new Error("Ask your admin."))} />);
  await userEvent.click(button("Remove SCHOOL"));
  expect((await screen.findAllByText("Ask your admin.")).length).toBeGreaterThan(0);
  expect(button("Remove SCHOOL")).toBeTruthy();
});

test("handoffs: the first one without a handoff has the work, and a move is said once", () => {
  const stops: HandoffStop[] = [
    { id: "a", name: "Finder", state: "running" },
    { id: "b", name: "Fixer" },
  ];
  const { rerender } = render(<AgentHandoffs title="Job" stops={stops} />);
  const now = () => screen.getAllByRole("listitem").filter((item) => item.getAttribute("aria-current") === "step");
  expect(now()[0].textContent).toContain("Finder");
  expect(screen.getByRole("status").textContent).toBe("");
  rerender(<AgentHandoffs title="Job" stops={[{ ...stops[0], state: "done", handoff: { reason: "It needs a fix.", items: [{ label: "Report" }] } }, { ...stops[1], state: "running" }]} />);
  expect(now()[0].textContent).toContain("Fixer");
  expect(screen.getByRole("status").textContent).toBe("Fixer has the work now");
  expect(screen.getByText("1 handoff")).toBeTruthy();
  expect(screen.getByText("Report")).toBeTruthy();
});

test("the console counts tools, and shows only the buttons that make sense", async () => {
  const session: AgentConsoleData = {
    id: "1",
    task: "Fix the cart",
    agent: { name: "Agent" },
    state: "running",
    entries: [
      { kind: "tool", id: "1", tool: "GitHub", label: "Read a file" },
      { kind: "tool", id: "2", tool: "GitHub", label: "Changed a file" },
      { kind: "tool", id: "3", tool: "Terminal", label: "Ran the tests", status: "failed" },
    ],
    cost: { spent: 0.5, limit: 2 },
  };
  const onTell = vi.fn(async () => {});
  const onPause = vi.fn(() => Promise.reject(new Error("no")));
  const { rerender } = render(<AgentConsole session={session} onTell={onTell} onPause={onPause} onContinue={vi.fn()} />);
  const tools = within(screen.getByText("Tools").parentElement!).getAllByRole("listitem");
  expect(tools.map((item) => item.textContent)).toEqual(["GitHub2", "Terminal1"]);
  expect(screen.queryByRole("button", { name: "Continue" })).toBeNull();
  await userEvent.click(button("Pause"));
  expect((await screen.findByRole("alert")).textContent).toBe("It could not be paused. Try again.");
  await userEvent.type(screen.getByLabelText("Message to Agent"), "  Use the test shop {Enter}");
  expect(onTell).toHaveBeenCalledWith("Use the test shop");
  await waitFor(() => expect((screen.getByLabelText("Message to Agent") as HTMLInputElement).value).toBe(""));
  rerender(<AgentConsole session={{ ...session, state: "done" }} onTell={onTell} onPause={onPause} />);
  expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
  expect(screen.queryByLabelText("Message to Agent")).toBeNull();
});

test("the race: the order counts finished answers only, and a new question starts clean", async () => {
  const answer: RaceAnswer = async function* ({ model }) {
    yield `Hello from ${model}`;
    if (model === "c") throw new Error("busy");
    await new Promise((resolve) => setTimeout(resolve, model === "a" ? 60 : 10));
  };
  const onPick = vi.fn();
  render(<ModelRace models={["a", "b", "c"].map((id) => ({ id, name: `Model ${id}` }))} answer={answer} onPick={onPick} />);
  await userEvent.type(screen.getByRole("textbox"), "Why?{Enter}");
  const card = (name: string) => within(screen.getByRole("article", { name }));
  await waitFor(() => expect(card("Model a").getByText("Second")).toBeTruthy(), { timeout: 8000 });
  expect(card("Model b").getByText("First")).toBeTruthy();
  expect(card("Model c").getByText("This answer did not arrive.")).toBeTruthy();
  await userEvent.click(card("Model c").getByRole("button"));
  expect(onPick).not.toHaveBeenCalled();
  await userEvent.click(card("Model b").getByRole("button"));
  expect(onPick).toHaveBeenCalledWith({ question: "Why?", model: "b" });
  await userEvent.click(button("Run again"));
  expect(card("Model b").queryByText("Your pick")).toBeNull();
});

test("the column of the AI: fills in all rows, says what is missing, and tries again", async () => {
  let isBroken = true;
  const onFill = vi.fn(async ({ row }: { row: { id: string } }): Promise<EnrichValue> => {
    if (row.id === "2" && isBroken) throw new Error("Nothing on their page");
    return { text: `Value ${row.id}`, isUnsure: row.id === "3" };
  });
  const onConfirm = vi.fn();
  const rows = ["1", "2", "3", "4"].map((id) => ({ id, name: `Company ${id}`, cells: [] }));
  render(<EnrichColumn label="Companies" columns={["Company"]} rows={rows} title="Built with" defaultPrompt="What do they use?" onFill={onFill} onConfirm={onConfirm} />);
  await userEvent.click(button("Fill in 4 rows"));
  expect(await screen.findByText("1 to check, 1 not found")).toBeTruthy();
  expect(screen.getByText("Nothing on their page")).toBeTruthy();
  await userEvent.click(button("This is right: Company 3"));
  expect(onConfirm.mock.lastCall?.[1]).toEqual({ text: "Value 3", isUnsure: false });
  isBroken = false;
  await userEvent.click(button("Try again: Company 2"));
  expect(await screen.findByText("All filled in")).toBeTruthy();
  expect(onFill).toHaveBeenCalledTimes(5);
});

test("the column of the AI: never more rows at once than allowed, and stop keeps what is there", async () => {
  let [now, most] = [0, 0];
  const onFill = vi.fn(async ({ signal }: { signal: AbortSignal }): Promise<EnrichValue> => {
    most = Math.max(most, ++now);
    await new Promise((resolve) => setTimeout(resolve, 20));
    now--;
    if (signal.aborted) throw signal.reason;
    return { text: "Found" };
  });
  const rows = Array.from({ length: 9 }, (_, at) => ({ id: `${at}`, name: `Company ${at}`, cells: [] }));
  render(<EnrichColumn label="Companies" columns={["Company"]} rows={rows} title="Built with" defaultPrompt="What?" onFill={onFill} atOnce={2} />);
  await userEvent.click(button("Fill in 9 rows"));
  await waitFor(() => expect(screen.getAllByText("Found").length).toBeGreaterThanOrEqual(2));
  await userEvent.click(button("Stop"));
  const kept = screen.getAllByText("Found").length;
  await new Promise((resolve) => setTimeout(resolve, 60));
  expect(screen.getAllByText("Found")).toHaveLength(kept);
  expect(button(`Fill in the other ${9 - kept}`)).toBeTruthy();
  expect(most).toBe(2);
});

test("alerts are found only when they last long enough, also at the end", () => {
  const history = [1, 5, 1, 5, 5, 1, 5, 5, 5];
  expect(findAlerts({ side: "above", limit: 4, lasts: 1 }, history)).toHaveLength(3);
  expect(findAlerts({ side: "above", limit: 4, lasts: 2 }, history)).toEqual([{ from: 3, to: 4 }, { from: 6, to: 8 }]);
  expect(findAlerts({ side: "above", limit: 5, lasts: 1 }, history)).toEqual([]);
  expect(findAlerts({ side: "below", limit: 2, lasts: 1 }, history)).toHaveLength(3);
});

test("alert rules can be added, changed, removed and saved", async () => {
  let isBroken = true;
  const onSave = vi.fn(async (_: AlertRule[]) => {
    if (isBroken) throw new Error("no");
  });
  render(<AlertRules metrics={[{ id: "errors", name: "failed requests", history: [1, 5, 1] }]} channels={[{ id: "mail", name: "Email" }]} durations={[{ value: 1, label: "at once" }]} period="the last day" onSave={onSave} />);
  expect(screen.getByText(/No alerts yet/)).toBeTruthy();
  await userEvent.click(button("Add an alert"));
  await userEvent.click(screen.getByRole("switch", { name: "Alert 1 is on" }));
  await userEvent.click(button("Save"));
  expect(await screen.findByText("Your alerts were not saved. Try again.")).toBeTruthy();
  isBroken = false;
  await userEvent.click(button("Save"));
  expect(await screen.findByText("Saved")).toBeTruthy();
  expect(onSave.mock.lastCall?.[0][0]).toMatchObject({ metric: "errors", side: "above", isOn: false, channel: "mail" });
  await userEvent.click(button("Remove alert 1"));
  expect(screen.getByText(/No alerts yet/)).toBeTruthy();
  expect(screen.getByText("Not saved yet")).toBeTruthy();
});
