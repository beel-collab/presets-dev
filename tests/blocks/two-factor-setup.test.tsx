import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { TwoFactorSetup } from "@/components/presets/two-factor-setup";

const usual = { secret: "JBSWY3DPEHPK3PXPKRSXG5DLMV4Q2MZT", account: "lena@presets.example", issuer: "Presets" };
const type = async () => {
  await userEvent.click(screen.getAllByRole("textbox")[0]);
  await userEvent.keyboard("123456");
};

test("shows the recovery codes of the server after the right code", async () => {
  const onConfirm = vi.fn(async () => ["k4mf-9xw2", "7tqh-c3vn"]);
  render(<TwoFactorSetup {...usual} onConfirm={onConfirm} />);
  await type();
  expect(onConfirm).toHaveBeenCalledExactlyOnceWith("123456");
  expect(await screen.findByText("7tqh-c3vn", {}, { timeout: 2000 })).toBeTruthy();
});

test("a wrong code and a broken call each say so, and nothing is turned on", async () => {
  const onConfirm = vi.fn(async (): Promise<string[] | null> => null);
  render(<TwoFactorSetup {...usual} onConfirm={onConfirm} />);
  await type();
  expect(await screen.findByText(/^That code is not right/)).toBeTruthy();
  onConfirm.mockImplementationOnce(() => {
    throw new Error("no");
  });
  await type();
  expect(await screen.findByText(/^We could not check the code/)).toBeTruthy();
  expect(screen.queryByText("Save your recovery codes")).toBeNull();
});

test("very long names do not break the picture, and the key stays whole", () => {
  const { container } = render(<TwoFactorSetup {...usual} account={"ä".repeat(300)} issuer={"Hoff & Weber ".repeat(20)} onConfirm={vi.fn()} />);
  expect(container.querySelector("a[href^='otpauth:']")?.getAttribute("href")).toContain(`secret=${usual.secret}&`);
});

test("without a key it waits, and takes no code", () => {
  render(<TwoFactorSetup {...usual} secret={undefined} onConfirm={vi.fn()} />);
  expect(screen.getAllByRole<HTMLInputElement>("textbox")[0].disabled).toBe(true);
});
