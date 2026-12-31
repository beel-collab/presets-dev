import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Cta } from "@/components/presets/cta";
import Banner from "@/registry/examples/cta/banner";
import Split from "@/registry/examples/cta/split";

test("shows only what it gets", () => {
  render(<Cta title="Ship it" action={{ label: "Start", href: "/start" }} />);
  expect(screen.getByRole("region").textContent).toBe("Ship itStart");
});

test.each(["centered", "split", "banner"] as const)("%s names its section and has both links", (layout) => {
  render(<Cta layout={layout} title="Ship it" action={{ label: "Start", href: "/start" }} second={{ label: "Ask us", href: "/ask" }} />);
  expect(screen.getByRole("region", { name: "Ship it" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Start" }).getAttribute("href")).toBe("/start");
  expect(screen.getByRole("link", { name: "Ask us" }).getAttribute("href")).toBe("/ask");
});

test("the examples render", () => {
  render(<><Split /><Banner /></>);
  expect(screen.getAllByRole("region")).toHaveLength(2);
});
