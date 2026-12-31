import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { EmailLinkLogin } from "@/components/presets/email-link-login";

const ask = () => userEvent.click(screen.getByRole("button", { name: "Email me a link" }));

test("sends the link to the address, and says so after it was sent", async () => {
  let finish = () => {};
  const onSend = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<EmailLinkLogin onSend={onSend} />);
  await userEvent.type(screen.getByLabelText("Email"), "lena@presets.example");
  await ask();
  expect(onSend).toHaveBeenCalledExactlyOnceWith("lena@presets.example");
  expect(screen.queryByText("Check your email")).toBeNull();
  finish();
  expect(await screen.findByText("Check your email")).toBeTruthy();
});

test("says when it was not sent, and keeps the address", async () => {
  render(<EmailLinkLogin email="lena@presets.example" onSend={() => Promise.reject(new Error("no"))} />);
  await ask();
  expect(await screen.findByText(/^We could not send the email/)).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>("Email").value).toBe("lena@presets.example");
});

test("when onOpened throws at once, people still see where the link went", async () => {
  render(
    <EmailLinkLogin
      email="lena@presets.example"
      onSend={async () => null}
      onOpened={() => {
        throw new Error("no");
      }}
    />,
  );
  await ask();
  expect(await screen.findByText("Check your email")).toBeTruthy();
});

test("the other ways and the last line go away after the link was sent", async () => {
  render(
    <EmailLinkLogin app="Presets" email="lena@presets.example" onSend={async () => null} footer="New here?">
      <button>Passkey</button>
    </EmailLinkLogin>,
  );
  expect(screen.getByRole("heading", { name: "Sign in to Presets" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Passkey" })).toBeTruthy();
  await ask();
  expect(await screen.findByText("Check your email")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Passkey" })).toBeNull();
  expect(screen.queryByText("New here?")).toBeNull();
});
