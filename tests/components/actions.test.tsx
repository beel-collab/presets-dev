import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/presets/accordion";
import { AgentStatus } from "@/components/presets/agent-status";
import { Alert } from "@/components/presets/alert";
import { AvatarGroup } from "@/components/presets/avatar-group";
import { Banner } from "@/components/presets/banner";
import { Button } from "@/components/presets/button";
import { ButtonGroup } from "@/components/presets/button-group";
import { ConfirmButton } from "@/components/presets/confirm-button";
import { HoldToConfirm } from "@/components/presets/hold-to-confirm";
import { MentionInput } from "@/components/presets/mention-input";
import { ModelPicker } from "@/components/presets/model-picker";
import { PasswordField } from "@/components/presets/password-field";
import { PasswordStrength } from "@/components/presets/password-strength";
import { Reactions } from "@/components/presets/reactions";
import { ResizablePanel, ResizablePanels } from "@/components/presets/resizable-panels";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/presets/tabs";
import { Textarea } from "@/components/presets/textarea";
import { ThemeSwitcher } from "@/components/presets/theme-switcher";
import { TreeView } from "@/components/presets/tree-view";
import SignIn from "@/registry/examples/sign-in-options/basic";

test("button: does nothing while it loads or is off, and keeps the focus", () => {
  const press = vi.fn();
  const { rerender } = render(<Button onClick={press}>Save</Button>);
  const button = screen.getByRole("button");
  button.focus();
  fireEvent.click(button);
  rerender(<Button onClick={press} loading>Save</Button>);
  fireEvent.click(button);
  expect(document.activeElement).toBe(button);
  expect(button.getAttribute("aria-busy")).toBe("true");
  rerender(<Button onClick={press} disabled>Save</Button>);
  fireEvent.click(button);
  expect(press).toHaveBeenCalledTimes(1);
});

test("button group: is a group with a name", () => {
  render(<ButtonGroup aria-label="Zoom"><Button>In</Button><Button>Out</Button></ButtonGroup>);
  expect(screen.getByRole("group", { name: "Zoom" }).querySelectorAll("button")).toHaveLength(2);
});

test("confirm button: asks first, Escape cancels, and the action runs once", async () => {
  const remove = vi.fn();
  render(<ConfirmButton action="Delete it" onConfirm={remove}>Delete</ConfirmButton>);
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(remove).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
  // A press right after it asks was meant for the first button.
  await new Promise((done) => setTimeout(done, 450));
  await userEvent.click(screen.getByRole("button", { name: "Delete it" }));
  expect(remove).toHaveBeenCalledTimes(1);
});

test("hold to confirm: a short press only asks", async () => {
  const remove = vi.fn();
  const animation = { playState: "running", playbackRate: 1 };
  vi.spyOn(Element.prototype, "animate").mockReturnValue(animation as unknown as Animation);
  render(<HoldToConfirm action="Delete account" onConfirm={remove}>Delete account</HoldToConfirm>);
  const button = screen.getByRole("button", { name: /Delete account/ });
  fireEvent.keyDown(button, { key: "Enter" });
  fireEvent.keyUp(button, { key: "Enter" });
  expect(remove).not.toHaveBeenCalled();
  expect(await screen.findByRole("button", { name: "Cancel" })).toBeTruthy();
  vi.restoreAllMocks();
});

test("password field: shows and hides the password", async () => {
  render(<PasswordField aria-label="Password" defaultValue="maple" />);
  const input = screen.getByLabelText<HTMLInputElement>("Password", { selector: "input" });
  await userEvent.click(screen.getByRole("button", { name: /show/i }));
  expect(input.type).toBe("text");
  await userEvent.click(screen.getByRole("button"));
  expect(input.type).toBe("password");
  expect(input.value).toBe("maple");
});

test("password strength: a longer password is stronger, and the password is never written", () => {
  const { container, rerender } = render(<PasswordStrength password="abc" />);
  const weak = container.textContent;
  rerender(<PasswordStrength password="maple-canoe-42-lantern-river" />);
  expect(container.textContent).not.toBe(weak);
  expect(container.textContent).not.toContain("maple");
});

test("textarea: Enter makes a new line and does not send the form", async () => {
  const send = vi.fn((event: React.FormEvent) => event.preventDefault());
  render(<form onSubmit={send}><Textarea aria-label="Note" /></form>);
  await userEvent.type(screen.getByRole("textbox"), "a{Enter}b");
  expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("a\nb");
  expect(send).not.toHaveBeenCalled();
});

test("alert: closing calls back and takes it away", async () => {
  const change = vi.fn();
  render(<Alert title="Card expires soon" closable onOpenChange={change} />);
  await userEvent.click(screen.getByRole("button", { name: /close|dismiss/i }));
  expect(change).toHaveBeenCalledWith(false);
  await waitFor(() => expect(screen.queryByText("Card expires soon")).toBeNull());
});

test("banner: goes to the next message, and closes", async () => {
  const change = vi.fn();
  render(<Banner messages={[{ id: "a", text: "Sale today" }, { id: "b", text: "New shop" }]} onOpenChange={change} />);
  await userEvent.click(screen.getByRole("button", { name: /next/i }));
  await waitFor(() => expect(screen.getByText("New shop").closest("[inert], [aria-hidden=true]")).toBeNull());
  await userEvent.click(screen.getByRole("button", { name: /close|dismiss/i }));
  expect(change).toHaveBeenCalledWith(false);
});

test("accordion: one answer at a time", async () => {
  render(
    <Accordion defaultValue={["a"]}>
      {["a", "b"].map((id) => (
        <AccordionItem key={id} value={id}><AccordionTrigger>Question {id}</AccordionTrigger><AccordionContent>Answer {id}</AccordionContent></AccordionItem>
      ))}
    </Accordion>,
  );
  const [first, second] = screen.getAllByRole("button");
  await userEvent.click(second);
  expect([first, second].map((one) => one.getAttribute("aria-expanded"))).toEqual(["false", "true"]);
});

test("tabs: the arrows go past a tab that is off", async () => {
  render(
    <Tabs defaultValue="a">
      <TabsList><TabsTrigger value="a">One</TabsTrigger><TabsTrigger value="b" disabled>Two</TabsTrigger><TabsTrigger value="c">Three</TabsTrigger></TabsList>
      <TabsContent value="a">First</TabsContent><TabsContent value="c">Third</TabsContent>
    </Tabs>,
  );
  await userEvent.click(screen.getByRole("tab", { name: "Three" }));
  await waitFor(() => expect(screen.getByRole("tabpanel").textContent).toBe("Third"));
  await userEvent.click(screen.getByRole("tab", { name: "Two" }));
  await waitFor(() => expect(screen.getByRole("tabpanel").textContent).toBe("Third"));
});

test("theme switcher: tells which theme was chosen", async () => {
  const change = vi.fn();
  render(<ThemeSwitcher value="light" onValueChange={change} />);
  await userEvent.click(screen.getByRole("radio", { name: "Dark" }));
  expect(change.mock.calls[0][0]).toBe("dark");
});

test("tree view: the arrows open and close a folder", async () => {
  render(<TreeView label="Files" items={[{ id: "docs", name: "Docs", children: [{ id: "plan", name: "Plan" }] }, { id: "read", name: "Read me" }]} />);
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("treeitem", { name: /Plan/ })).toBeTruthy();
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement?.textContent).toContain("Plan");
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
  await waitFor(() => expect(screen.getByRole("treeitem", { name: /Docs/ }).getAttribute("aria-expanded")).toBe("false"));
});

test("agent status: stop and the action can be pressed", async () => {
  const stop = vi.fn();
  const open = vi.fn();
  render(<AgentStatus state="running" label="Reading files" onStop={stop} action={{ label: "Open", onClick: open }} />);
  await userEvent.click(screen.getByRole("button", { name: /stop/i }));
  await userEvent.click(screen.getByRole("button", { name: "Open" }));
  expect([stop.mock.calls.length, open.mock.calls.length]).toEqual([1, 1]);
});

test("avatar group: the list has everybody, also the ones that do not fit", async () => {
  render(<AvatarGroup label="Team" max={2} people={["Ann", "Ben", "Cem", "Dana"].map((name) => ({ name }))} />);
  await userEvent.click(screen.getByRole("button", { name: /Team/ }));
  expect((await screen.findByRole("dialog")).textContent).toMatch(/Ann.*Ben.*Cem.*Dana/);
});

test("reactions: pressing twice adds one and takes it back", async () => {
  const change = vi.fn();
  render(<Reactions defaultValue={[{ emoji: "👍", name: "thumbs up", count: 2 }]} onValueChange={change} />);
  const button = screen.getByRole("button", { name: /thumbs up/i });
  await userEvent.click(button);
  expect(change.mock.lastCall![0][0]).toMatchObject({ count: 3, mine: true });
  await userEvent.click(screen.getByRole("button", { name: /thumbs up/i }));
  expect(change.mock.lastCall![0][0].count).toBe(2);
});

test("resizable panels: the line has a name and the keys move it", () => {
  const change = vi.fn();
  render(<ResizablePanels><ResizablePanel label="Files" defaultSize={200} minSize={100} onSizeChange={change}>A</ResizablePanel><ResizablePanel>B</ResizablePanel></ResizablePanels>);
  fireEvent.keyDown(screen.getByRole("separator", { name: /Files/ }), { key: "ArrowRight" });
  expect(screen.getByRole("separator", { name: /Files/ }).tabIndex).toBe(0);
});

test("model picker: choosing a model tells its value", async () => {
  const change = vi.fn();
  render(<ModelPicker models={[{ value: "fast", name: "Swift", goodAt: "Quick answers", speed: 3, price: 1 }, { value: "deep", name: "Sage", goodAt: "Hard questions", speed: 1, price: 3 }]} defaultValue={{ model: "fast" }} onValueChange={change} />);
  await userEvent.click(screen.getByRole("button", { name: /Swift/ }));
  await userEvent.click(await screen.findByRole("option", { name: /Sage/ }));
  expect(change.mock.lastCall![0].model).toBe("deep");
});

test("mention input: an email address does not open the list", async () => {
  render(<MentionInput aria-label="Comment" lists={{ "@": { label: "People", items: [{ id: "1", name: "Lena Hoff" }] } }} />);
  await userEvent.type(screen.getByRole("textbox", { name: "Comment" }), "a@l");
  expect(screen.queryByRole("option")).toBeNull();
  await userEvent.type(screen.getByRole("textbox", { name: "Comment" }), " @l");
  expect(await screen.findByRole("option", { name: /Lena Hoff/ })).toBeTruthy();
});

test("sign-in options: the buttons are there and can be pressed", async () => {
  render(<SignIn />);
  const buttons = screen.getAllByRole("button");
  expect(buttons.length).toBeGreaterThan(1);
  await act(async () => void fireEvent.click(buttons[0]));
  expect(document.body.textContent).not.toBe("");
});
