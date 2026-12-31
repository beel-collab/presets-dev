import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";

test("the list shows the line under a name, and the box shows only the name", async () => {
  render(
    <Select items={[{ value: "me", label: "Only me" }]} defaultValue="me" defaultOpen>
      <SelectTrigger aria-label="Access">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="me" icon={<svg />} description="Nobody else can open it.">
          Only me
        </SelectItem>
      </SelectContent>
    </Select>,
  );
  expect((await screen.findByRole("option")).textContent).toContain("Nobody else can open it.");
  expect(document.querySelector("[data-slot=select-trigger]")?.textContent).toBe("Only me");
});
