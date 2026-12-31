import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { SecuritySettings, type SecuritySettingsProps } from "@/components/presets/security-settings";

const usual: SecuritySettingsProps = {
  email: "lena@presets.example",
  passwordChanged: "9 months ago",
  recoveryCodes: 8,
  devices: [
    { id: "1", kind: "laptop", name: "Work laptop", place: "Berlin", seen: "now", current: true },
    { id: "2", kind: "phone", name: "Lena’s phone", place: "Berlin", seen: "today" },
  ],
  onChangePassword: async () => true,
  onTurnOffTwoStep: async () => {},
  onSignOut: async () => {},
  setUpHref: "/two-step",
};
async function fill() {
  await userEvent.click(screen.getByRole("button", { name: /^Change/ }));
  await userEvent.type(screen.getByLabelText("Password you use now"), "old secret");
  await userEvent.type(screen.getByLabelText("New password"), "a much longer secret");
  await userEvent.click(screen.getByRole("button", { name: "Change password" }));
}

test("sends both passwords, and says changed after the server did", async () => {
  let finish: (right: boolean) => void = () => {};
  const onChangePassword = vi.fn(() => new Promise<boolean>((resolve) => (finish = resolve)));
  render(<SecuritySettings {...usual} onChangePassword={onChangePassword} />);
  await fill();
  expect(onChangePassword).toHaveBeenCalledExactlyOnceWith({ now: "old secret", next: "a much longer secret", signOutOthers: true });
  expect(screen.getByText("Changed 9 months ago")).toBeTruthy();
  finish(true);
  expect(await screen.findByText("Changed just now")).toBeTruthy();
});

test("a password that was not changed says so, and stays in the form", async () => {
  render(<SecuritySettings {...usual} onChangePassword={() => Promise.reject(new Error("no"))} />);
  await fill();
  expect(await screen.findByText(/^Your password was not changed/)).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>("New password").value).toBe("a much longer secret");
});

test("a device that was not signed out stays, and it says so", async () => {
  const onSignOut = vi.fn(() => Promise.reject(new Error("no")));
  render(<SecuritySettings {...usual} onSignOut={onSignOut} />);
  await userEvent.click(screen.getByRole("button", { name: "Sign out Lena’s phone, Berlin" }));
  expect(onSignOut).toHaveBeenCalledExactlyOnceWith(["2"]);
  expect(await screen.findByText("Lena’s phone is still signed in. Try again.")).toBeTruthy();
});

test("links to new recovery codes only when there is a page for them", () => {
  const { rerender } = render(<SecuritySettings {...usual} />);
  expect(screen.queryByRole("link", { name: "Get new ones" })).toBeNull();
  rerender(<SecuritySettings {...usual} recoveryCodesHref="/codes" />);
  expect(screen.getByRole("link", { name: "Get new ones" }).getAttribute("href")).toBe("/codes");
});
