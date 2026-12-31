import { act, fireEvent, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, test } from "vitest";
import { Calendar } from "@/components/presets/calendar";
import { Checkbox, CheckboxGroup } from "@/components/presets/checkbox";
import { ChipGroup } from "@/components/presets/chip-group";
import { ColorPicker } from "@/components/presets/color-picker";
import { Combobox, ComboboxInput } from "@/components/presets/combobox";
import { DatePicker, DateRangePicker } from "@/components/presets/date-picker";
import { DateTimePicker } from "@/components/presets/date-time-picker";
import { ElasticSlider } from "@/components/presets/elastic-slider";
import { ExpandingSelect } from "@/components/presets/expanding-select";
import { Field } from "@/components/presets/field";
import { HistogramSlider } from "@/components/presets/histogram-slider";
import { LensSlider } from "@/components/presets/lens-slider";
import { MoneyInput } from "@/components/presets/money-input";
import { MultiSelect } from "@/components/presets/multi-select";
import { NumberField } from "@/components/presets/number-field";
import { PhoneInput } from "@/components/presets/phone-input";
import { QuantityStepper } from "@/components/presets/quantity-stepper";
import { CheckboxCard, CheckboxCards, RadioCard, RadioCards } from "@/components/presets/radio-cards";
import { Radio, RadioGroup } from "@/components/presets/radio-group";
import { Rating } from "@/components/presets/rating";
import { ScrubInput } from "@/components/presets/scrub-input";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Slider } from "@/components/presets/slider";
import { Switch } from "@/components/presets/switch";
import { TagInput } from "@/components/presets/tag-input";
import { TextEditor } from "@/components/presets/text-editor";
import { TimePicker } from "@/components/presets/time-picker";
import { ToggleGroup, ToggleGroupItem } from "@/components/presets/toggle-group";

type Root = HTMLElement;
const one = (root: Root, selector: string, index = 0) => root.querySelectorAll<HTMLElement>(selector)[index];
const click = (selector: string, index = 0) => (root: Root) => void fireEvent.click(one(root, selector, index));
const type = (selector: string, text: string, key = "Enter") => (root: Root) => {
  fireEvent.focus(one(root, selector));
  fireEvent.change(one(root, selector), { target: { value: text } });
  fireEvent.keyDown(one(root, selector), { key });
};
const key = (selector: string, name: string) => (root: Root) => void fireEvent.keyDown(one(root, selector), { key: name });

const options = [
  { value: "a", label: "A" },
  { value: "b", label: "B" },
];

const fields: [name: string, field: ReactNode, change: (root: Root) => void][] = [
  ["checkbox", <Checkbox key="f" name="f" defaultChecked />, click("[role=checkbox]")],
  ["checkbox that starts empty", <Checkbox key="f" name="f" />, click("[role=checkbox]")],
  [
    "checkbox group",
    <CheckboxGroup key="f" defaultValue={["a"]}>
      <Checkbox name="f" value="a" />
      <Checkbox name="f" value="b" />
    </CheckboxGroup>,
    click("[role=checkbox]", 1),
  ],
  ["switch", <Switch key="f" name="f" defaultChecked />, click("[role=switch]")],
  [
    "radio group",
    <RadioGroup key="f" name="f" defaultValue="a">
      <Radio value="a" />
      <Radio value="b" />
    </RadioGroup>,
    click("[role=radio]", 1),
  ],
  [
    "radio cards",
    <RadioCards key="f" name="f" defaultValue="a">
      <RadioCard value="a" title="A" />
      <RadioCard value="b" title="B" />
    </RadioCards>,
    click("[role=radio]", 1),
  ],
  [
    "checkbox cards",
    <Field key="f" name="f">
      <CheckboxCards defaultValue={["a"]}>
        <CheckboxCard value="a" title="A" />
        <CheckboxCard value="b" title="B" />
      </CheckboxCards>
    </Field>,
    click("[role=checkbox]", 1),
  ],
  ["rating", <Rating key="f" name="f" defaultValue={2} />, click("[role=radio]", 3)],
  ["segmented control", <SegmentedControl key="f" name="f" aria-label="F" options={options} defaultValue="a" />, click("[role=radio]", 1)],
  ["segmented control without a choice", <SegmentedControl key="f" name="f" aria-label="F" options={options} />, click("[role=radio]", 1)],
  ["chip group", <ChipGroup key="f" name="f" options={options} defaultValue={["a"]} />, click("button", 1)],
  [
    "toggle group",
    <ToggleGroup key="f" name="f" defaultValue={["a"]} multiple>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </ToggleGroup>,
    click("button", 1),
  ],
  ["multi select", <MultiSelect key="f" name="f" aria-label="F" items={options} defaultValue={["a", "b"]} />, click("[data-chip=shown] button, button[aria-label^=Remove]")],
  ["tag input", <TagInput key="f" name="f" defaultValue={["a"]} />, type("input:not([aria-hidden])", "b")],
  ["number field", <NumberField key="f" name="f" defaultValue={3} />, click("button", 1)],
  ["scrub input", <ScrubInput key="f" name="f" label="W" defaultValue={3} />, type("input:not([aria-hidden])", "9")],
  ["money input", <MoneyInput key="f" name="f" defaultValue={300} />, type("input:not([aria-hidden])", "9")],
  ["slider", <Slider key="f" name="f" aria-label="F" defaultValue={30} />, key("input", "ArrowRight")],
  ["slider with two ends", <Slider key="f" name="f" defaultValue={[30, 60]} />, key("input", "ArrowRight")],
  ["elastic slider", <ElasticSlider key="f" name="f" aria-label="F" defaultValue={30} />, key("input", "ArrowRight")],
  ["lens slider", <LensSlider key="f" name="f" label="F" min={0} max={100} defaultValue={[30, 60]} />, key("input", "ArrowRight")],
  ["histogram slider", <HistogramSlider key="f" name="f" label="F" data={[5, 40]} min={0} max={100} defaultValue={[30, 60]} />, key("input", "ArrowRight")],
  ["quantity stepper", <QuantityStepper key="f" name="f" aria-label="Milk" defaultValue={2} />, click("button", 1)],
  ["color picker", <ColorPicker key="f" name="f" defaultValue="#ff0000" />, (root) => void fireEvent.change(one(root, "input"), { target: { value: "#00ff00" } })],
  ["phone input", <PhoneInput key="f" name="f" defaultValue="+12125550123" />, type("[data-slot=phone-number]", "3105550123")],
  ["date picker", <DatePicker key="f" name="f" defaultValue="2026-01-05" />, type("input[type=text]", "2026-02-09")],
  ["date range picker", <DateRangePicker key="f" name="f" defaultValue={{ start: "2026-01-05", end: "2026-01-08" }} />, type("input[type=text]", "feb 3 - 9 2026")],
  ["date and time picker", <DateTimePicker key="f" name="f" defaultValue="2026-01-05T10:00" />, type("input[type=text]", "2026-02-09T11:00")],
  ["time picker", <TimePicker key="f" name="f" defaultValue="09:00" />, type("input[type=text]", "14:30")],
  ["calendar", <Calendar key="f" name="f" defaultValue="2026-01-05" />, click('[data-date="2026-01-09"]')],
  [
    "text editor",
    <TextEditor key="f" name="f" aria-label="F" defaultValue="Old text" />,
    (root) => {
      one(root, "[contenteditable]").innerHTML = "<p>New text</p>";
      fireEvent.input(one(root, "[contenteditable]"));
    },
  ],
];

// The browser has these for bold and italic, and jsdom does not.
document.queryCommandState = () => false;
document.queryCommandValue = () => "";

/** What people see, without what only the browser knows. */
const seen = (root: Root) =>
  [
    root.textContent,
    ...[...root.querySelectorAll("[aria-checked], [aria-pressed], [data-selected]")].map((part) => `${part.getAttribute("aria-checked")}${part.getAttribute("aria-pressed")}`),
    ...[...root.querySelectorAll("input")].map((input) => (["checkbox", "radio"].includes(input.type) ? input.checked : input.value)),
  ].join("|");
const sent = (root: Root) => JSON.stringify([...new FormData(root.querySelector("form")!)]);

async function reset(root: Root) {
  await act(async () => {
    root.querySelector("form")!.reset();
    await new Promise((done) => setTimeout(done, 20));
  });
}

describe("a form reset", () => {
  test.each(fields)("%s goes back to where it started, on the screen and in the form", async (_, field, change) => {
    const { container } = render(<form>{field}</form>);
    await act(async () => {});
    const before = [seen(container), sent(container)];
    await act(async () => change(container));
    expect(sent(container)).not.toBe(before[1]);
    await reset(container);
    expect(sent(container)).toBe(before[1]);
    expect(seen(container)).toBe(before[0]);
    // It still works after that.
    await act(async () => change(container));
    expect(sent(container)).not.toBe(before[1]);
  });

  test("a value of the app stays, and the form sends what people see", async () => {
    const { container } = render(
      <form>
        <Checkbox name="terms" checked onCheckedChange={() => {}} />
        <Switch name="mail" checked={false} onCheckedChange={() => {}} />
        <RadioGroup name="speed" value="b">
          <Radio value="a" />
          <Radio value="b" />
        </RadioGroup>
      </form>,
    );
    const before = [seen(container), sent(container)];
    await reset(container);
    expect([seen(container), sent(container)]).toEqual(before);
  });

  test("another form, or a reset that the app stops, changes nothing", async () => {
    const { container } = render(
      <>
        <form onReset={(event) => event.preventDefault()}>
          <Switch name="mail" />
        </form>
        <form id="other" />
      </>,
    );
    fireEvent.click(one(container, "[role=switch]"));
    await act(async () => {
      container.querySelector<HTMLFormElement>("#other")!.reset();
      await new Promise((done) => setTimeout(done, 20));
    });
    await reset(container);
    expect(one(container, "[role=switch]").getAttribute("aria-checked")).toBe("true");
  });

  test("the choice in a list goes back too", async () => {
    const { container } = render(
      <form>
        <ExpandingSelect name="state" aria-label="State" options={options} defaultValue="a" />
        <Combobox name="who" items={["Ana", "Ben"]} defaultValue="Ana">
          <ComboboxInput aria-label="Who" />
        </Combobox>
      </form>,
    );
    expect(sent(container)).toContain("Ana");
    await act(async () => void fireEvent.click(one(container, "[data-slot=combobox-input] button")));
    await reset(container);
    expect(sent(container)).toBe('[["state","a"],["who","Ana"]]');
  });
});

test("a control that names a form somewhere else is reset with it", async () => {
  const { container } = render(
    <>
      <form id="far" />
      <RadioGroup name="f" form="far" defaultValue="a">
        <Radio value="a" />
        <Radio value="b" />
      </RadioGroup>
    </>,
  );
  const checked = () => [...container.querySelectorAll("[role=radio]")].map((radio) => radio.getAttribute("aria-checked"));
  fireEvent.click(container.querySelectorAll("[role=radio]")[1]);
  expect(checked()).toEqual(["false", "true"]);
  container.querySelector("form")!.reset();
  await act(async () => void (await new Promise((done) => setTimeout(done, 5))));
  expect(checked()).toEqual(["true", "false"]);
});
