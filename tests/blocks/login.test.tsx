import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { Login } from "@/components/presets/login";
import { LoginSplit, type LoginSplitProps } from "@/components/presets/login-split";

const both = [
  ["login", Login],
  ["login-split", (props: Omit<LoginSplitProps, "children">) => <LoginSplit {...props}>Something to see</LoginSplit>],
] as const;
const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
async function fill() {
  await userEvent.type(field("Email"), "lena@presets.example");
  await userEvent.type(field("Password"), "secret");
  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
}

test.each(both)("%s sends the email and password once, and shows the message of the server", async (_, Block) => {
  let answer: (text: string) => void = () => {};
  const onSignIn = vi.fn(() => new Promise<string | null>((resolve) => (answer = resolve)));
  render(<Block onSignIn={onSignIn} />);
  await fill();
  await userEvent.type(field("Password"), "{Enter}");
  expect(onSignIn).toHaveBeenCalledExactlyOnceWith({ email: "lena@presets.example", password: "secret" });
  answer("Wrong email or password.");
  expect(await screen.findByText("Wrong email or password.")).toBeTruthy();
  expect(field("Email").value).toBe("lena@presets.example");
});

test.each(both)("%s says so when the call breaks, also when it throws at once", async (_, Block) => {
  render(
    <Block
      onSignIn={() => {
        throw new Error("no");
      }}
    />,
  );
  await fill();
  expect(await screen.findByText(/^We couldn’t sign you in/)).toBeTruthy();
});

test.each(both)("%s only shows the ways that are connected", async (_, Block) => {
  const onSignInWith = vi.fn(async () => {});
  const { rerender } = render(<Block onSignIn={async () => null} />);
  expect(screen.queryByRole("button", { name: "Google" })).toBeNull();
  expect(screen.queryByRole("group")).toBeNull();
  rerender(<Block onSignIn={async () => null} onSignInWith={onSignInWith} />);
  await userEvent.click(screen.getByRole("button", { name: "Google" }));
  expect(onSignInWith).toHaveBeenCalledExactlyOnceWith("google");
});

test.each(both)("%s has your title and logo, and only the links that go somewhere", (_, Block) => {
  const { rerender } = render(<Block onSignIn={async () => null} title="Sign in to Yard" logo={<img src="/yard.svg" alt="Yard Bikes" />} />);
  expect(screen.getByRole("heading", { name: "Sign in to Yard" })).toBeTruthy();
  expect(screen.getByAltText("Yard Bikes")).toBeTruthy();
  expect(screen.queryByRole("link", { name: /Forgot|Create/ })).toBeNull();
  rerender(<Block onSignIn={async () => null} forgotHref="/reset" signUpHref="/join" />);
  expect(screen.getAllByRole("link", { name: /Forgot|Create/ }).map((link) => link.getAttribute("href")).sort()).toEqual(["/join", "/reset"]);
});

afterEach(() => vi.unstubAllGlobals());

test("the passkey is the first way, and its answer shows beside it", async () => {
  vi.stubGlobal("PublicKeyCredential", { parseRequestOptionsFromJSON: () => ({}) });
  const passkeys = { getOptions: vi.fn(async () => "This passkey is not known here."), verify: async () => null };
  render(<Login onSignIn={async () => null} onSignInWith={async () => {}} passkeys={passkeys} />);
  const names = screen.getAllByRole("button").map((button) => button.textContent);
  expect(names[0]).toBe("Sign in with a passkey");
  expect(names.at(-1)).toBe("Sign in");
  await userEvent.click(screen.getByRole("button", { name: "Sign in with a passkey" }));
  expect(await screen.findByText("This passkey is not known here.")).toBeTruthy();
});
