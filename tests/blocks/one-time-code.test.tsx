import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { OneTimeCode } from "@/components/presets/one-time-code";

const boxes = () => screen.getAllByRole<HTMLInputElement>("textbox").map(({ value }) => value).join("");
const type = async () => {
  await userEvent.click(screen.getAllByRole("textbox")[0]);
  await userEvent.keyboard("123456");
};

test("checks the whole code once, and clears a wrong one", async () => {
  const onVerify = vi.fn(async () => "This code is wrong.");
  render(<OneTimeCode email="lena@presets.example" onVerify={onVerify} />);
  await type();
  expect(await screen.findByText("This code is wrong.")).toBeTruthy();
  expect(onVerify).toHaveBeenCalledExactlyOnceWith("123456");
  expect(boxes()).toBe("");
  expect(screen.queryByRole("button", { name: "Send a new code" })).toBeNull();
});

test("a call that throws at once shows an error, and the code stays", async () => {
  render(
    <OneTimeCode
      email="lena@presets.example"
      onVerify={() => {
        throw new Error("no");
      }}
    />,
  );
  await type();
  expect(await screen.findByText(/^Something went wrong/)).toBeTruthy();
  expect(boxes()).toBe("123456");
});

test("says that a new code was sent only after it was", async () => {
  let finish = () => {};
  const onSendNew = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<OneTimeCode email="lena@presets.example" onVerify={async () => null} onSendNew={onSendNew} />);
  await userEvent.click(screen.getByRole("button", { name: "Send a new code" }));
  expect(onSendNew).toHaveBeenCalledExactlyOnceWith("lena@presets.example");
  expect(screen.queryByText("We sent a new code.")).toBeNull();
  finish();
  expect(await screen.findByText("We sent a new code.")).toBeTruthy();
});
