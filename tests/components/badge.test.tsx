import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { Badge } from "@/components/presets/badge";

test("a sign is a picture that screen readers skip, before the words", () => {
  const { container } = render(<Badge sign="check">Paid</Badge>);
  expect(container.firstElementChild!.firstElementChild!.matches("svg[aria-hidden=true]")).toBe(true);
  expect(container.textContent).toBe("Paid");
});

test("without a sign or size, the badge is as small as before", () => {
  const { container } = render(<Badge>Paid</Badge>);
  expect(container.querySelector("svg")).toBeNull();
  expect(container.firstElementChild!.className).toContain("text-xs");
});
