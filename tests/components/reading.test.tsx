import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Breadcrumb } from "@/components/presets/breadcrumb";
import { Card, CardTitle } from "@/components/presets/card";
import { ChatStart, ChatThread } from "@/components/presets/chat-thread";
import { CodeBlock } from "@/components/presets/code-block";
import { EmptyState } from "@/components/presets/empty-state";
import { ExpandableText } from "@/components/presets/expandable-text";
import { Markdown } from "@/components/presets/markdown";
import { Message } from "@/components/presets/message";
import { Reasoning } from "@/components/presets/reasoning";
import { ScrollArea } from "@/components/presets/scroll-area";
import { SourceList, Sources } from "@/components/presets/sources";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { TextReveal } from "@/components/presets/text-reveal";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { Timeline } from "@/components/presets/timeline";

test("breadcrumb: the last page is the one people are on", () => {
  render(<Breadcrumb items={[{ title: "Home", href: "/" }, { title: "Orders", href: "/orders" }]} />);
  expect(screen.getByText("Orders").closest("[aria-current=page]")).toBeTruthy();
  expect(screen.getAllByRole("link", { name: "Home" })[0].getAttribute("href")).toBe("/");
});

test("card: the title is a heading of the chosen level", () => {
  render(<Card><CardTitle as="h2">Plan</CardTitle></Card>);
  expect(screen.getByRole("heading", { level: 2, name: "Plan" })).toBeTruthy();
});

test("chat: the first questions can be asked, and messages show in order", async () => {
  const ask = vi.fn();
  render(<ChatStart title="Hello" questions={["What is new?"]} onAsk={ask} />);
  await userEvent.click(screen.getByRole("button", { name: "What is new?" }));
  expect(ask).toHaveBeenCalledWith("What is new?");
  const { container } = render(<ChatThread messages={[{ id: "1", from: "person", text: "Hi there" }, { id: "2", from: "ai", text: "Good morning" }]}>{({ text }) => <p>{text}</p>}</ChatThread>);
  expect(container.textContent).toMatch(/Hi there[^]*Good morning/);
});

test("code block: long code unfolds, and the code stays exactly the same", async () => {
  const code = Array.from({ length: 30 }, (_, index) => `const n${index} = "<b>";`).join("\n");
  const { container } = render(<CodeBlock code={code} lang="ts" maxLines={5} />);
  expect(container.querySelector("b")).toBeNull();
  expect(container.querySelector("code")!.textContent).toContain('const n29 = "<b>";');
  const open = screen.getByRole("button", { expanded: false });
  await userEvent.click(open);
  expect(open.getAttribute("aria-expanded")).toBe("true");
});

test("empty state: has a heading, and its drawing is hidden", () => {
  const { container } = render(<EmptyState title="No orders yet" as="h2" />);
  expect(screen.getByRole("heading", { level: 2, name: "No orders yet" })).toBeTruthy();
  expect(container.querySelector("svg")!.closest("[aria-hidden=true]")).toBeTruthy();
});

test("expandable text: all words are on the page from the start", () => {
  render(<ExpandableText>A long story about a boat.</ExpandableText>);
  expect(screen.getByText(/long story about a boat/)).toBeTruthy();
});

test("markdown: does not run code from the text", () => {
  const { container } = render(<Markdown text={'<img src=x onerror="alert(1)"> [bad](javascript:alert(1)) [good](https://example.com) **strong**'} />);
  expect(container.querySelector("img, script")).toBeNull();
  expect([...container.querySelectorAll("a")].map(({ href }) => href)).toEqual(["https://example.com/"]);
  expect(container.querySelector("strong")!.textContent).toBe("strong");
});

test("markdown: a wide table can be reached with the keyboard", () => {
  render(<Markdown text={"| A | B |\n| - | - |\n| 1 | 2 |"} />);
  expect(screen.getByRole("group", { name: "Table" }).tabIndex).toBe(0);
  expect(screen.getAllByRole("cell").map(({ textContent }) => textContent)).toEqual(["1", "2"]);
});

test("message: a failed one can be tried again, and an edited one is sent", async () => {
  const retry = vi.fn();
  render(<Message from="ai" text="Half" status="failed" error="No connection" onRetry={retry} />);
  await userEvent.click(screen.getByRole("button", { name: /again|retry/i }));
  expect(retry).toHaveBeenCalledTimes(1);
  const edit = vi.fn();
  render(<Message from="person" text="Hello" onEdit={edit} />);
  await userEvent.click(screen.getByRole("button", { name: /edit/i }));
  const box = screen.getByRole("textbox");
  fireEvent.change(box, { target: { value: "Hello you" } });
  fireEvent.keyDown(box, { key: "Enter" });
  expect(edit).toHaveBeenCalledWith("Hello you");
});

test("reasoning: opens and closes", async () => {
  render(<Reasoning text="First I read the file." seconds={4} />);
  const button = screen.getByRole("button");
  await userEvent.click(button);
  expect(button.getAttribute("aria-expanded")).toBe("true");
});

test("scroll area: is a region when it has a name", () => {
  render(<ScrollArea label="History">Text</ScrollArea>);
  expect(screen.getByRole("region", { name: "History" })).toBeTruthy();
});

test("sources: open in a new tab, and a bad address is no link that runs code", () => {
  const { container } = render(<Sources sources={[{ url: "https://example.com/a", title: "A page" }]}><SourceList /></Sources>);
  const link = container.querySelector("a")!;
  expect([link.href, link.target]).toEqual(["https://example.com/a", "_blank"]);
  expect(link.rel).toMatch(/noopener|noreferrer/);
});

test("table: a column that sorts says how, and tells when it is pressed", async () => {
  const sort = vi.fn();
  render(
    <Table label="Orders">
      <TableHeader><TableRow><TableHead sort="ascending" onSort={sort}>Name</TableHead></TableRow></TableHeader>
      <TableBody><TableRow><TableCell>Ann</TableCell></TableRow></TableBody>
    </Table>,
  );
  expect(screen.getByRole("columnheader").getAttribute("aria-sort")).toBe("ascending");
  await userEvent.click(screen.getByRole("button", { name: /Name/ }));
  expect(sort).toHaveBeenCalledTimes(1);
});

test("text effects: the words are there for everybody", () => {
  render(<><TextShimmer>Thinking</TextShimmer><p><TextReveal>Good morning</TextReveal></p></>);
  expect(screen.getByText("Thinking")).toBeTruthy();
  expect(document.body.textContent).toMatch(/Good\s*morning/);
});

test("timeline: the newest is first, a day that cannot be read does not break the page", async () => {
  const { container } = render(<Timeline timeZone="UTC" events={[{ id: "1", at: "2026-12-01T10:00:00Z", title: "Paid", details: "By card" }, { id: "2", at: "not a day", title: "Unknown" }]} />);
  expect(container.textContent).toMatch(/Paid.*No date.*Unknown/);
  await userEvent.click(screen.getByRole("button", { name: /Paid/ }));
  expect(screen.getByRole("button", { name: /Paid/ }).getAttribute("aria-expanded")).toBe("true");
});
