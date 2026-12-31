import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { UsageMeter } from "@/components/presets/usage-meter";

test("both sizes say the same, and only lg has the large number", () => {
  const show = (size?: "lg") => {
    const { container, unmount } = render(<UsageMeter label="Storage" limit={100} size={size} parts={[{ label: "Photos", value: 60 }, { label: "Videos", value: 24.5 }]} />);
    const seen = { text: container.textContent, value: screen.getByRole("meter").getAttribute("aria-valuetext"), large: screen.getByText("84.5").className.includes("text-3xl") };
    unmount();
    return seen;
  };
  expect(show("lg")).toEqual({ ...show(), large: true });
  expect(show()).toMatchObject({ large: false, value: "84.5 of 100 used. Almost full, 15.5 left." });
});
