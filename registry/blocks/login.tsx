"use client";

import { type ReactNode, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { PasswordField } from "@/components/presets/password-field";
import { SignInOptions } from "@/components/presets/sign-in-options";
import { type PasskeySignIn, passkeysWork, signInWithPasskey, usePasskeySuggestions } from "@/components/presets/sign-in-options-passkey";
import { cn } from "@/lib/utils";

export interface Credentials {
  email: string;
  password: string;
}

export interface LoginProps {
  /** Checks the email and password on your server. Return a message to show an error, or nothing when it worked. */
  onSignIn: (credentials: Credentials) => Promise<string | null | void>;
  /** Starts Google or GitHub, with the id "google" or "github". Without it, their buttons are not there. */
  onSignInWith?: (provider: string) => Promise<string | null | void>;
  /** Two calls to your server, for passkeys. With them, the passkey is the first and strongest way. */
  passkeys?: PasskeySignIn;
  title?: string;
  /** The line below the title. */
  text?: string;
  /** Your logo, above the title. */
  logo?: ReactNode;
  /** The page for a new password. Without it, the link is not there. */
  forgotHref?: string;
  /** The page to create an account. Without it, the line is not there. */
  signUpHref?: string;
}

const providers = ["google", "github"] as const;
const never = () => () => {};
const link = "rounded-sm underline underline-offset-4 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2";

export function Login({ onSignIn, onSignInWith, passkeys, title = "Sign in", text, logo, forgotHref, signUpHref }: LoginProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  /** Which of the ways above the form is busy. */
  const [busy, setBusy] = useState<"passkey" | "provider" | null>(null);
  const waiting = busy !== null;
  // The server cannot know if the browser has passkeys, so it shows them. That is right for almost everyone.
  const hasPasskey = useSyncExternalStore(never, passkeysWork, () => true) && Boolean(passkeys);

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

  async function choose(option: string) {
    setError(null);
    return (await (option === "passkey" ? signInWithPasskey(passkeys!) : onSignInWith!(option))) || null;
  }

  // Without passkeys it stays paused, so it never asks for them.
  usePasskeySuggestions(passkeys!, { paused: !passkeys || loading || waiting, onPick: run });

  return (
    <section className="flex w-full justify-center px-4 py-16">
      <Card className="w-full max-w-sm shadow-sm sm:p-6">
        <CardHeader>
          {logo && <div className="mb-3 [&>img]:h-8 [&>svg]:h-8">{logo}</div>}
          <CardTitle as="h1" className="text-2xl font-semibold tracking-tight">
            {title}
          </CardTitle>
          <CardDescription>{text ?? (hasPasskey ? "Use your fingerprint, face or device PIN." : "Welcome back. Enter your details.")}</CardDescription>
        </CardHeader>
        <CardContent>
          {hasPasskey && (
            <SignInOptions
              aria-label="Passkey"
              options={["passkey"]}
              layout="list"
              form={onSignInWith ? "none" : "below"}
              onSelect={choose}
              disabled={loading || busy === "provider"}
              onPendingChange={(pending) => setBusy(pending ? "passkey" : null)}
              className="gap-3 [&_button]:bg-primary [&_button]:text-base [&_button]:text-primary-foreground [&_button]:hover:not-data-disabled:bg-primary/85"
            />
          )}
          {onSignInWith && (
            <SignInOptions options={[...providers]} form="below" onSelect={choose} disabled={loading || busy === "passkey"} onPendingChange={(pending) => setBusy(pending ? "provider" : null)} className={hasPasskey ? "mt-2" : undefined} />
          )}
          <Form<Credentials> className={cn("flex flex-col gap-5", (hasPasskey || onSignInWith) && "mt-4")} onFormSubmit={(credentials) => run(() => onSignIn(credentials))}>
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
                  <a href={forgotHref} className={`${link} text-muted-foreground`}>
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
            <Button type="submit" size="lg" variant={hasPasskey ? "outline" : "default"} loading={loading} disabled={waiting}>
              Sign in
            </Button>
          </Form>
          {signUpHref && (
            <p className="mt-6 text-center text-muted-foreground">
              New here?{" "}
              <a href={signUpHref} className={`${link} text-foreground`}>
                Create an account
              </a>
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
