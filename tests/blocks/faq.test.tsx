import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Faq } from "@/components/presets/faq";

test("the first answer is open, and nothing stands below them", () => {
  render(<Faq title="Before you start" questions={[{ question: "One?", answer: "Yes." }, { question: "Two?", answer: "No." }]} />);
  expect(screen.getAllByRole("button").map((button) => [button.textContent, button.getAttribute("aria-expanded")])).toEqual([["One?", "true"], ["Two?", "false"]]);
  expect(screen.getByRole("region", { name: "Before you start" })).toBeTruthy();
  expect(screen.queryByRole("link")).toBeNull();
});

test("has room for a line below", () => {
  render(<Faq questions={[{ question: "One?", answer: "Yes." }]}>Call us.</Faq>);
  expect(screen.getByText("Call us.")).toBeTruthy();
});

test("in two columns every answer is there without a press", () => {
  render(<Faq layout="columns" questions={[{ question: "One?", answer: "Yes." }, { question: "Two?", answer: "No." }]} />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getAllByRole("heading", { level: 3 }).map((title) => title.textContent)).toEqual(["One?", "Two?"]);
});

test("the search opens the first answer it finds, marks the word, and has a way back", () => {
  render(<Faq layout="search" questions={[{ topic: "Start", question: "One?", answer: "In an afternoon." }, { topic: "Data", question: "Two?", answer: "In Málaga." }]} />);
  expect(screen.getAllByRole("heading", { level: 3 }).map((title) => title.textContent)).toEqual(["Start", "Data"]);
  const search = screen.getByRole("searchbox", { name: "Search the questions" });
  fireEvent.change(search, { target: { value: "malaga" } });
  expect(screen.getByRole("status").textContent).toBe("1 answer");
  expect(screen.getByRole("button", { name: "Two?" }).getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText("Málaga").tagName).toBe("MARK");
  fireEvent.change(search, { target: { value: "zebra" } });
  expect(screen.getByText("Nothing about “zebra”")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Show all questions" }));
  expect(screen.getByRole("button", { name: "One?" })).toBeTruthy();
});
