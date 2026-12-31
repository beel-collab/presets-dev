import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { LogoMarquee } from "@/components/presets/logo-marquee";
import { Logos } from "@/components/presets/logos";
import { StatsBand } from "@/components/presets/stats-band";
import { StoryStage } from "@/components/presets/story-stage";
import { Team } from "@/components/presets/team";
import { Testimonials } from "@/components/presets/testimonials";

test("without customers the sections show nothing", () => {
  const { container } = render(
    <>
      <Logos title="Customers" companies={[]} />
      <LogoMarquee title="Customers" companies={[]} />
      <Testimonials title="Quotes" testimonials={[]} />
      <StoryStage title="Stories" stories={[]} />
    </>,
  );
  expect(container.textContent).toBe("");
});

test("a logo picture takes the place of the name", () => {
  render(<Logos title="Customers" companies={[{ name: "Presets", logo: <img src="/presets.svg" alt="Presets" /> }, { name: "Oakline" }]} />);
  const [presets, oakline] = screen.getAllByRole("listitem");
  expect(within(presets).getByRole("img", { name: "Presets" })).toBeTruthy();
  expect(presets.textContent).toBe("");
  expect(oakline.textContent).toBe("Oakline");
});

test("the first person is open, unless nobody should be", () => {
  const people = [
    { id: "a", name: "Sam Ortiz", role: "Wood", about: "One" },
    { id: "b", name: "Sam Ortiz", role: "Paint", about: "Two" },
  ];
  const { unmount } = render(<Team title="Us" people={people} />);
  expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-expanded"))).toEqual(["true", "false"]);
  unmount();
  render(<Team title="Us" people={people} defaultOpen={null} />);
  expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-expanded"))).toEqual(["false", "false"]);
});

test("a large picture comes after the name of the person", () => {
  render(<Team title="Us" people={[{ name: "Lena Hoff", role: "Joiner", about: "One", picture: { src: "/hands.jpg", alt: "Two hands mark a board" } }, { name: "Owen Adams", role: "Design", about: "Two" }]} />);
  expect(screen.getByRole("button", { name: /^Lena Hoff\s*Joiner\s*Two hands mark a board/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /^Owen Adams/ })).toBeTruthy();
});

test("a picture of the work takes the place of the initials", () => {
  render(<Testimonials title="Quotes" testimonials={[{ quote: "It works.", name: "Lena Hoff", role: "Baker", picture: { src: "/dough.jpg", alt: "Dough" } }, { quote: "It does.", name: "Owen Adams", role: "Florist" }]} />);
  const [lena, owen] = screen.getAllByRole("listitem");
  expect(within(lena).getByRole("img", { name: "Dough" })).toBeTruthy();
  expect(lena.textContent).not.toContain("LH");
  expect(owen.textContent).toContain("OA");
});

const story = (company: string, before: number, now: number) => ({
  company, quote: "It works.", person: "Lena Hoff", role: "Owner", measure: { label: "Orders", unit: "orders", before, now },
});

test("the bars also fit a number that went up, and no change from zero", () => {
  const { container } = render(<StoryStage title="Stories" stories={[story("Up", 10, 40), story("Zero", 0, 0)]} />);
  const bars = [...container.querySelectorAll<HTMLElement>("[style*='--now']")];
  expect(bars.map((bar) => [bar.style.getPropertyValue("--before"), bar.style.getPropertyValue("--now")])).toEqual([
    ["-75%", "0%"], ["-75%", "0%"], ["-100%", "-100%"], ["-100%", "-100%"],
  ]);
});

test("the last story can go away while it is open", async () => {
  Element.prototype.scrollTo ??= () => {};
  const stories = [story("One", 4, 2), story("Two", 4, 2)];
  const { rerender } = render(<StoryStage title="Stories" stories={stories} />);
  await userEvent.click(screen.getByRole("button", { name: "Next: Two" }));
  rerender(<StoryStage title="Stories" stories={stories.slice(0, 1)} />);
  expect(screen.getByRole("tab", { name: "One" }).getAttribute("aria-selected")).toBe("true");
});

test("the page from the server holds the finished numbers", () => {
  const html = renderToString(
    <StatsBand
      title="Numbers"
      stats={[
        { value: 61204, label: "parcels", proof: "Counted by hand.", picture: { type: "line", values: [1, 61204] } },
        { value: 4.8, decimals: 1, suffix: " of 5", label: "stars", proof: "All ratings." },
      ]}
    />,
  );
  expect(html).toContain("61,204");
  expect(html).toContain("4.8 of 5");
});
