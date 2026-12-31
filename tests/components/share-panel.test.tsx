import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { SharePanel } from "@/components/presets/share-panel";

test("an address that is added while the invitation is sent stays", async () => {
  let sent = () => {};
  render(<SharePanel link="https://example.com/a" people={[]} onChange={() => new Promise<void>((done) => (sent = done))} />);
  const add = (email: string) => {
    fireEvent.change(screen.getByRole("textbox", { name: /email|invite|people/i }), { target: { value: email } });
    fireEvent.keyDown(screen.getByRole("textbox", { name: /email|invite|people/i }), { key: "Enter" });
  };
  add("ann@example.com");
  fireEvent.click(screen.getByRole("button", { name: /^(invite|send)/i }));
  add("ben@example.com");
  await act(async () => sent());
  expect(screen.getByRole("button", { name: /remove ben@example.com/i })).toBeTruthy();
});
