import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { TextEditor } from "@/components/presets/text-editor";
import { indentHtml, markdownToHtml } from "@/components/presets/text-editor-markdown";

test("html for people has each block on its own line, and code stays as it is", () => {
  const markdown = "## Plan\n\nGo **live**.\n\n- One\n   - Inner\n- Two\n\n> Quote\n\n```\nif (a < b) {\n  <p>\n}\n```";
  expect(indentHtml(markdownToHtml(markdown))).toBe(
    [
      "<h2>Plan</h2>",
      "<p>Go <strong>live</strong>.</p>",
      "<ul>",
      "  <li>One",
      "    <ul>",
      "      <li>Inner</li>",
      "    </ul>",
      "  </li>",
      "  <li>Two</li>",
      "</ul>",
      "<blockquote>",
      "  <p>Quote</p>",
      "</blockquote>",
      "<pre>if (a &lt; b) {",
      "  &lt;p&gt;",
      "}</pre>",
    ].join("\n"),
  );
});

// jsdom has no editing commands. The editor only asks them if the cursor is in bold text.
document.queryCommandState ??= () => false;
document.execCommand ??= () => false;

test("the views show the text people wrote, and going back keeps it", () => {
  render(<TextEditor views aria-label="Notes" defaultValue="Hello" />);
  const text = screen.getByRole("textbox", { name: "Notes" });
  text.innerHTML = "<p>Hello <strong>Owen</strong></p>";
  fireEvent.input(text);
  fireEvent.click(screen.getByRole("radio", { name: "Markdown" }));
  expect(screen.getByRole("group", { name: "Markdown" }).textContent).toBe("Hello **Owen**\n");
  // The buttons for bold and lists would change a text that nobody sees.
  expect(screen.queryByRole("toolbar")).toBeNull();
  expect(screen.queryByRole("textbox")).toBeNull();
  fireEvent.click(screen.getByRole("radio", { name: "HTML" }));
  expect(screen.getByRole("group", { name: "HTML" }).textContent).toBe("<p>Hello <strong>Owen</strong></p>\n");
  fireEvent.click(screen.getByRole("radio", { name: "Text" }));
  expect(screen.getByRole("textbox", { name: "Notes" }).textContent).toBe("Hello Owen");
  expect(screen.getByRole("toolbar")).toBeTruthy();
});

test("without views there is no switch", () => {
  render(<TextEditor aria-label="Notes" />);
  expect(screen.queryByRole("radio")).toBeNull();
});
