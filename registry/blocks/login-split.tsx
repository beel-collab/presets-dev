"use client";

import { type ReactNode, useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { PasswordField } from "@/components/presets/password-field";
import { SignInOptions } from "@/components/presets/sign-in-options";
import { type PasskeySignIn, signInWithPasskey, usePasskeySuggestions } from "@/components/presets/sign-in-options-passkey";

export interface Credentials {
  email: string;
  password: string;
}

export interface LoginSplitProps {
  /** Checks the email and password on your server. Return a message to show an error, or nothing when it worked. */
  onSignIn: (credentials: Credentials) => Promise<string | null | void>;
  /** Starts Google or GitHub, with the id "google" or "github". Without it, their buttons are not there. */
  onSignInWith?: (provider: string) => Promise<string | null | void>;
  /** Two calls to your server, for passkeys. Without them, the button is not there. */
  passkeys?: PasskeySignIn;
  title?: string;
  /** Your logo, such as an img with the name as alt text. */
  logo?: ReactNode;
  /** Your name in words, when you have no logo. */
  company?: string;
  homeHref?: string;
  /** The page for a new password. Without it, the link is not there. */
  forgotHref?: string;
  /** The page to create an account. Without it, the line is not there. */
  signUpHref?: string;
  /** What fills the second half. It is hidden where there is no room for two halves. */
  children: ReactNode;
}

const link = "rounded-sm underline underline-offset-4 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2";

export function LoginSplit({ onSignIn, onSignInWith, passkeys, title = "Sign in", logo, company, homeHref = "/", forgotHref, signUpHref, children }: LoginSplitProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [waiting, setWaiting] = useState(false);

  /** The password form, and a passkey picked in the suggestions of the email field. */
  async function run(work: () => Promise<string | null | void>) {
    if (loading || waiting) return;
    setLoading(true);
    setError(null);
    try {
      setError((await work()) || null);
    } catch {
      setError("We couldn’t sign you in. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const options = [...(onSignInWith ? (["google", "github"] as const) : []), ...(passkeys ? (["passkey"] as const) : [])];
  async function choose(option: string) {
    setError(null);
    return (await (option === "passkey" ? signInWithPasskey(passkeys!) : onSignInWith!(option))) || null;
  }

  // Without passkeys it stays paused, so it never asks for them.
  usePasskeySuggestions(passkeys!, { paused: !passkeys || loading || waiting, onPick: run });

  return (
    <main className="@container w-full">
      <div className="grid min-h-svh @4xl:grid-cols-2">
        <section aria-labelledby="login-split-title" className="flex flex-col px-5 py-5 text-sm @4xl:px-10 @4xl:py-6">
          <a href={homeHref} className="flex items-center gap-2 self-start rounded-sm text-lg font-semibold tracking-tight outline-ring focus-visible:outline-2 focus-visible:outline-offset-4">
            {logo ?? company}
          </a>
          {/* On a phone the form starts near the top, so the keyboard does not cover it. */}
          <div className="mx-auto flex w-full max-w-sm flex-col pt-12 pb-10 @4xl:my-auto @4xl:pt-10">
            <h1 id="login-split-title" className="text-3xl font-semibold tracking-tight">
              {title}
            </h1>
            {signUpHref && (
              <p className="mt-2 text-muted-foreground">
                New here?{" "}
                <a href={signUpHref} className={`${link} text-foreground`}>
                  Create an account
                </a>
              </p>
            )}
            <Form<Credentials> className="mt-8 flex flex-col gap-5" onFormSubmit={(credentials) => run(() => onSignIn(credentials))}>
              <Field name="email">
                <FieldLabel>Email</FieldLabel>
                <Input type="email" autoComplete={passkeys ? "username webauthn" : "username"} required />
                <FieldError match="valueMissing">Enter your email.</FieldError>
                <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
              </Field>
              <Field name="password">
                <div className="flex w-full items-center justify-between gap-4">
                  <FieldLabel>Password</FieldLabel>
                  {forgotHref && (
                    <a href={forgotHref} className={`${link} -my-1 py-1 text-muted-foreground`}>
                      Forgot it?
                    </a>
                  )}
                </div>
                <PasswordField autoComplete="current-password" required />
                <FieldError match="valueMissing">Enter your password.</FieldError>
              </Field>
              <div role="alert" className="text-destructive empty:sr-only">
                {error}
              </div>
              <Button type="submit" size="lg" loading={loading} disabled={waiting}>
                Sign in
              </Button>
            </Form>
            <SignInOptions className="mt-6" options={options} onSelect={choose} disabled={loading} onPendingChange={setWaiting} />
          </div>
        </section>
        <div className="m-3 ml-0 hidden rounded-3xl bg-[color-mix(in_oklab,var(--orange-soft)_18%,var(--muted))] @4xl:flex">{children}</div>
      </div>
    </main>
  );
}
