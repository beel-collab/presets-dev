"use client";

import { Fragment, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { Field, FieldDescription, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { PasswordField } from "@/components/presets/password-field";
import { SignInOptions } from "@/components/presets/sign-in-options";
import { type PasskeySignUp, signUpWithPasskey } from "@/components/presets/sign-in-options-passkey";

export interface Account {
  name: string;
  email: string;
  password: string;
}

export interface SignUpProps {
  /** Creates the account on your server. Return a message to show an error, or nothing when it worked. */
  onSignUp: (account: Account) => Promise<string | null | void>;
  /** Starts Google or GitHub, with the id "google" or "github". Without it, their buttons are not there. */
  onSignUpWith?: (provider: string) => Promise<string | null | void>;
  /** Gets the name and email, and gives two calls to your server that make the account with a passkey. Without it, the button is not there. */
  passkeys?: (account: Omit<Account, "password">) => PasskeySignUp;
  /** Your terms. Without this and privacyHref, the line about them is not there. */
  termsHref?: string;
  /** Your privacy policy. */
  privacyHref?: string;
  /** The page for people who have an account. Without it, the line is not there. */
  signInHref?: string;
}

const link = "rounded-sm underline underline-offset-4 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2";

export function SignUp({ onSignUp, onSignUpWith, passkeys, termsHref, privacyHref, signInHref }: SignUpProps) {
  const rules = [
    { name: "Terms", href: termsHref },
    { name: "Privacy Policy", href: privacyHref },
  ].filter(({ href }) => href);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const actions = useRef<{ validate: (name?: string) => void }>(null);

  async function submit(account: Account) {
    if (loading || waiting) return;
    setLoading(true);
    setError(null);
    try {
      setError((await onSignUp(account)) || null);
    } catch {
      setError("We couldn’t create your account. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const options = [...(onSignUpWith ? (["google", "github"] as const) : []), ...(passkeys ? (["passkey"] as const) : [])];
  async function choose(option: string) {
    setError(null);
    if (option !== "passkey") return (await onSignUpWith!(option)) || null;
    // A passkey takes the place of the password. The account still needs the rest.
    const fields = ["name", "email"].map((name) => form.current!.elements.namedItem(name) as HTMLInputElement);
    for (const field of fields) actions.current?.validate(field.name);
    const wrong = fields.find((field) => !field.validity.valid);
    if (wrong) {
      wrong.focus();
      return "Enter your name and email first. A passkey needs no password.";
    }
    const [name, email] = fields.map((field) => field.value);
    return signUpWithPasskey(passkeys!({ name, email }));
  }

  return (
    <section className="flex w-full justify-center px-4 py-16">
      <Card className="w-full max-w-sm shadow-sm sm:p-6">
        <CardHeader>
          <CardTitle as="h1" className="text-2xl font-semibold tracking-tight">
            Create an account
          </CardTitle>
          <CardDescription>It takes less than a minute.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form<Account> ref={form} actionsRef={actions} className="flex flex-col gap-5" onFormSubmit={submit}>
            <Field name="name">
              <FieldLabel>Name</FieldLabel>
              <Input autoComplete="name" required />
              <FieldError match="valueMissing">Enter your name.</FieldError>
            </Field>
            <Field name="email">
              <FieldLabel>Email</FieldLabel>
              <Input type="email" autoComplete="email" required />
              <FieldError match="valueMissing">Enter your email.</FieldError>
              <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
            </Field>
            <Field name="password">
              <FieldLabel>Password</FieldLabel>
              <PasswordField autoComplete="new-password" minLength={12} required />
              <FieldDescription>Use at least 12 characters.</FieldDescription>
              <FieldError match="valueMissing">Enter a password.</FieldError>
              <FieldError match="tooShort">This password is too short.</FieldError>
            </Field>
            <div role="alert" className="text-destructive empty:sr-only">
              {error}
            </div>
            <Button type="submit" size="lg" loading={loading} disabled={waiting}>
              Create account
            </Button>
          </Form>
          {/* On a phone three do not fit side by side, so each has a line of its own. */}
          <SignInOptions className={options.length > 2 ? "mt-6 max-sm:[&_button]:basis-full" : "mt-6"} action="Sign up with" options={options} onSelect={choose} disabled={loading} onPendingChange={setWaiting} />
          {rules.length > 0 && (
            <p className="mt-6 text-center text-xs text-balance text-muted-foreground">
              By creating an account, you agree to our{" "}
              {rules.map(({ name, href }, index) => (
                <Fragment key={name}>
                  {index > 0 && " and "}
                  <a href={href} className={link}>
                    {name}
                  </a>
                </Fragment>
              ))}
              .
            </p>
          )}
          {signInHref && (
            <p className="mt-6 text-center text-muted-foreground">
              Already have an account?{" "}
              <a href={signInHref} className={`${link} text-foreground`}>
                Sign in
              </a>
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
