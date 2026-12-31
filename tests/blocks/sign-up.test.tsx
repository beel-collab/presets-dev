import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { SignUp } from "@/components/presets/sign-up";

const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
async function fill() {
  await userEvent.type(field("Name"), "Lena Hoff");
  await userEvent.type(field("Email"), "lena@presets.example");
  await userEvent.type(field("Password"), "a long password");
  await userEvent.click(screen.getByRole("button", { name: "Create account" }));
}

test("sends what people typed, and shows the message of the server", async () => {
  const onSignUp = vi.fn(async () => "Try again tomorrow.");
  render(<SignUp onSignUp={onSignUp} />);
  await fill();
  expect(onSignUp).toHaveBeenCalledExactlyOnceWith({ name: "Lena Hoff", email: "lena@presets.example", password: "a long password" });
  expect(await screen.findByText("Try again tomorrow.")).toBeTruthy();
});

test("says so when the call breaks, and keeps what people typed", async () => {
  render(<SignUp onSignUp={() => Promise.reject(new Error("no"))} />);
  await fill();
  expect(await screen.findByText(/^We couldn’t create your account/)).toBeTruthy();
  expect(field("Name").value).toBe("Lena Hoff");
});

test("only shows the ways that are connected", async () => {
  const onSignUpWith = vi.fn(async () => {});
  const { rerender } = render(<SignUp onSignUp={async () => null} />);
  expect(screen.queryByRole("group")).toBeNull();
  rerender(<SignUp onSignUp={async () => null} onSignUpWith={onSignUpWith} />);
  await userEvent.click(screen.getByRole("button", { name: "GitHub" }));
  expect(onSignUpWith).toHaveBeenCalledExactlyOnceWith("github");
});
