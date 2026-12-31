import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Footer } from "@/components/presets/footer";

test("with only a name there are no made-up links and no empty lists", () => {
  render(<Footer company="Yard Bikes" />);
  expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["/"]);
  expect(screen.queryByRole("list")).toBeNull();
});

test("a logo, other links and icons take their places", () => {
  render(
    <Footer
      company="Presets"
      logo={<img src="/presets.svg" alt="Presets" />}
      columns={[{ title: "Help", links: [{ label: "Guides", href: "/guides" }] }]}
      legal={[{ label: "Privacy", href: "/privacy" }]}
      social={[{ label: "Videos", href: "/videos", icon: <svg /> }]}
    >
      <p>One email a month</p>
    </Footer>,
  );
  expect(screen.getAllByRole("link").map((link) => link.getAttribute("aria-label") ?? (link.textContent || link.querySelector("img")?.alt))).toEqual(["Presets", "Guides", "Privacy", "Videos"]);
  expect(screen.getByText("One email a month")).toBeTruthy();
  expect(screen.getByText(/© \d* ?Presets/)).toBeTruthy();
});

test("one row has every link without the group titles", () => {
  render(<Footer layout="row" columns={[{ title: "Help", links: [{ label: "Guides", href: "/guides" }] }, { title: "Company", links: [{ label: "Jobs", href: "/jobs" }] }]} />);
  expect(screen.queryByText("Help")).toBeNull();
  expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Guides", "Jobs"]);
});

test.each(["columns", "row", "large"] as const)("%s shows the name in words, links it, and has room for a form", (layout) => {
  render(<Footer layout={layout} company="Yard Bikes" homeHref="/"><p>One email a month</p></Footer>);
  expect(screen.getByRole("link", { name: "Yard Bikes" }).getAttribute("href")).toBe("/");
  expect(screen.queryByText("Presets")).toBeNull();
  expect(screen.getByText("One email a month")).toBeTruthy();
});
