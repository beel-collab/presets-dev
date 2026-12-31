import { render } from "@testing-library/react";
import { type ComponentProps, createRef } from "react";
import { expect, test } from "vitest";
import { AgentStatus } from "@/components/presets/agent-status";
import { Badge } from "@/components/presets/badge";
import { CodeBlock } from "@/components/presets/code-block";
import { ConfirmButton } from "@/components/presets/confirm-button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/presets/drawer";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";
import { Rating } from "@/components/presets/rating";
import userEvent from "@testing-library/user-event";

test("a ref gets the element, and the piece still works", async () => {
  const ref = createRef<HTMLDivElement>();
  const { container } = render(<Rating ref={ref} aria-label="Stars" defaultValue={2} />);
  expect(ref.current?.dataset.slot).toBe("rating");
  // This crashed when a ref took the place of the one inside.
  container.querySelector<HTMLElement>("[role=radio][aria-checked=true]")!.focus();
  await userEvent.keyboard("4");
  expect(container.querySelectorAll("[role=radio]")[3].getAttribute("aria-checked")).toBe("true");
});

test("every kind of ref arrives", () => {
  const seen: Record<string, HTMLElement | null> = {};
  const to = (name: string) => (element: HTMLElement | null) => {
    seen[name] = element;
  };
  const { unmount } = render(
    <>
      <AgentStatus ref={to("status")} state="running" />
      <CodeBlock ref={to("code")} code="1" lang={"ts" as ComponentProps<typeof CodeBlock>["lang"]} />
      <ConfirmButton ref={to("confirm")} onConfirm={() => {}}>
        Delete
      </ConfirmButton>
      <RadioCards ref={to("cards")} aria-label="Plan">
        <RadioCard value="a" title="A" />
      </RadioCards>
      <Badge ref={to("badge")}>New</Badge>
      <Drawer open>
        <DrawerContent ref={to("drawer")}>
          <DrawerTitle>Menu</DrawerTitle>
        </DrawerContent>
      </Drawer>
    </>,
  );
  for (const name of ["status", "code", "confirm", "cards", "badge", "drawer"]) expect(seen[name], name).toBeInstanceOf(HTMLElement);
  expect(seen.confirm?.tagName).toBe("BUTTON");
  unmount();
  expect(Object.values(seen).every((element) => element === null)).toBe(true);
});
