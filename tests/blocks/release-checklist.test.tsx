import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ReleaseChecklist, type ReleaseChecklistProps } from "@/components/presets/release-checklist";

const no = () => Promise.reject(new Error("no"));
const usual: ReleaseChecklistProps = {
  release: { version: "2.0", previous: "1.9", title: "The shop 2.0", people: 1000, steps: [10, 100] },
  checks: [{ id: "links", title: "Links work", state: "failed", blocks: true }],
  onStart: no,
  onStop: no,
  onTakeBack: no,
};
async function passOver() {
  await userEvent.click(screen.getByRole("button", { name: /^Skip ?Links work/ }));
  await userEvent.type(screen.getByRole("textbox"), "Only one old page has it.");
  await userEvent.click(screen.getByRole("button", { name: "Skip it" }));
}

test("starts the release once, and says when that did not work", async () => {
  const onStart = vi.fn(no);
  render(<ReleaseChecklist {...usual} checks={[]} onStart={onStart} />);
  await userEvent.click(screen.getByRole("button", { name: "Start with 10%" }));
  expect(await screen.findByText("That did not work, and nothing changed. Try again.")).toBeTruthy();
  expect(onStart).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Nothing holds it back")).toBeTruthy();
});

test("skips a check with the reason people wrote", async () => {
  const onPassOver = vi.fn(async () => {});
  render(<ReleaseChecklist {...usual} onPassOver={onPassOver} />);
  await passOver();
  expect(onPassOver).toHaveBeenCalledExactlyOnceWith("links", "Only one old page has it.");
});

test("the reason stays open while it saves, so people see that it did not work", async () => {
  let fail = () => {};
  render(<ReleaseChecklist {...usual} onPassOver={() => new Promise((_, reject) => (fail = () => reject(new Error("no"))))} />);
  await passOver();
  await userEvent.keyboard("{Escape}");
  fail();
  expect((await screen.findByText("That did not work. Try again.")).closest("[inert]")).toBeNull();
  expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("Only one old page has it.");
});

test("without its checks a release does not look ready", () => {
  render(<ReleaseChecklist {...usual} checks={undefined} />);
  expect(screen.getByText("Loading the release")).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});

test("counts what is ready, and only what the release waits for", () => {
  render(
    <ReleaseChecklist
      {...usual}
      checks={[
        { id: "a", title: "Tests", state: "passed", blocks: true },
        { id: "b", title: "Links", state: "failed", blocks: true, passedOver: { by: "Lena Hoff", reason: "Only one old page" } },
        { id: "c", title: "Texts", state: "waiting", detail: "Asked yesterday", blocks: true, person: { name: "Owen Adams" } },
        { id: "d", title: "Size", state: "failed" },
      ]}
    />,
  );
  expect(screen.getByText("2 of 3 ready")).toBeTruthy();
  expect(screen.getByText("1 thing holds it back")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Start with 10%" }).getAttribute("aria-disabled")).toBe("true");
});
