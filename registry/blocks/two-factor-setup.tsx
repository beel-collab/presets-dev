"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { Card } from "@/components/presets/card";
import { CodeField } from "@/components/presets/code-field";
import { CopyButton } from "@/components/presets/copy-button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Skeleton } from "@/components/presets/skeleton";
import { QrPicture } from "@/components/presets/two-factor-setup-picture";
import { RecoveryCodes } from "@/components/presets/two-factor-setup-recovery";
import { cn } from "@/lib/utils";

export interface TwoFactorSetupProps {
  /** The new key from your server, in letters A to Z and numbers 2 to 7. Leave it out while it loads. */
  secret?: string | null;
  /** The person, as their app will show it. */
  account: string;
  /** Your product, as the app will show it. */
  issuer: string;
  /** Checks the code on your server, and turns two-step sign-in on. Return the recovery codes, or null when the code is wrong. Throw an error when it did not work. */
  onConfirm: (code: string) => Promise<string[] | null>;
  /** Called when the recovery codes are saved. Send people back to their settings here. */
  onFinish?: () => void;
  /** The page people came from, for a link at the end. */
  backHref?: string;
}

/** The most letters that fit in the QR code. */
const room = 213;

/** The address that authenticator apps read from the QR code. A name that is too long for it is cut, never the key. */
function appLink({ secret, account, issuer }: { secret: string; account: string; issuer: string }) {
  for (let most = Math.max(account.length, issuer.length); ; most--) {
    const [person, product] = [account, issuer].map((name) => encodeURIComponent([...name].slice(0, most).join("")));
    const link = `otpauth://totp/${product}:${person}?secret=${secret}&issuer=${product}`;
    if (link.length <= room || most <= 0) return link;
  }
}

export function TwoFactorSetup({ secret, account, issuer, onConfirm, onFinish, backHref }: TwoFactorSetupProps) {
  const [step, setStep] = useState<"app" | "right" | "codes" | "done">("app");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  // On a phone nobody can scan their own screen, so a button opens the app there, and the picture is one press away.
  const [hasPicture, setHasPicture] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const link = secret ? appLink({ secret, account, issuer }) : null;

  // The check in the picture is seen first, and then the recovery codes come.
  useEffect(() => {
    if (step !== "right") return;
    const timer = setTimeout(() => setStep("codes"), 900);
    return () => clearTimeout(timer);
  }, [step]);

  useEffect(() => {
    if (step === "codes" || step === "done") title.current?.focus();
    if (step !== "codes" && step !== "right") return;
    // Two-step sign-in is on now. Without these codes, a lost phone locks people out.
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [step]);

  const heads = {
    app: ["Connect your phone", "After this, signing in takes your password and a code from your phone."],
    codes: ["Save your recovery codes", "Two-step sign-in is on. If you lose your phone, each of these codes lets you in once."],
    done: ["Two-step sign-in is on", "Next time you sign in, have your phone with you."],
  };
  const [heading, text] = heads[step === "right" ? "app" : step];

  return (
    <Card className="@container w-full max-w-2xl gap-0 p-0 text-sm">
      <div className="p-4 @lg:p-5">
        <h2 ref={title} tabIndex={-1} className="text-lg font-semibold outline-none">
          {heading}
        </h2>
        <p className="mt-0.5 max-w-prose text-pretty text-muted-foreground">{text}</p>
      </div>
      {(step === "app" || step === "right") && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-7 gap-y-6 border-t p-4 @lg:grid-cols-[auto_minmax(0,1fr)] @lg:p-5">
          <QrPicture text={link} confirmed={step === "right"} className={cn("justify-self-center", !hasPicture && step === "app" && "pointer-coarse:@max-lg:hidden")} />
          <div className="flex min-w-0 flex-col gap-6">
            <Part number={1} title="Add your account to an authenticator app">
              {link && (
                <div className="mt-2 mb-3 hidden flex-col gap-2 pointer-coarse:@max-lg:flex">
                  <a href={link} className={buttonVariants({ variant: "secondary", className: "h-11" })}>
                    Open your authenticator app
                  </a>
                  {!hasPicture && (
                    <Button variant="outline" className="h-10 pointer-coarse:h-11" onClick={() => setHasPicture(true)}>
                      Scan with another phone
                    </Button>
                  )}
                </div>
              )}
              <p className="text-muted-foreground">
                <span className="pointer-coarse:@max-lg:hidden">Scan the picture, or type this key:</span>
                <span className="hidden pointer-coarse:@max-lg:inline">Or paste this key into the app:</span>
              </p>
              {secret ? (
                <div className="mt-2 flex items-start gap-1 rounded-md bg-muted py-1 pr-1 pl-3">
                  <code className="flex min-w-0 flex-wrap gap-x-2 py-2 font-mono text-xs leading-5">
                    {/* In groups of four, so it is easy to type. */}
                    {secret.match(/.{1,4}/g)?.map((part, index) => <span key={index}>{part}</span>)}
                  </code>
                  <CopyButton value={secret} aria-label="Copy the key" className="shrink-0" />
                </div>
              ) : (
                <Skeleton className="my-3 h-3.5 w-56 max-w-full" />
              )}
            </Part>
            <Part number={2} title="Enter the code it shows">
              <CodeForm
                disabled={!secret}
                confirmed={step === "right"}
                onConfirm={async (code) => {
                  const codes = await onConfirm(code);
                  if (!codes) return false;
                  setRecoveryCodes(codes);
                  setStep("right");
                  return true;
                }}
              />
            </Part>
          </div>
        </div>
      )}
      {step === "codes" && (
        <RecoveryCodes
          codes={recoveryCodes}
          issuer={issuer}
          account={account}
          onSaved={() => {
            setStep("done");
            onFinish?.();
          }}
        />
      )}
      {step === "done" && backHref && (
        <div className="border-t p-4 @lg:px-5">
          <a href={backHref} className={buttonVariants({ variant: "secondary" })}>
            Back to security
          </a>
        </div>
      )}
    </Card>
  );
}

function Part({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex gap-3">
      <span aria-hidden="true" className="mt-px grid size-6 shrink-0 place-items-center rounded-full bg-chosen text-xs font-semibold text-chosen-ink tabular-nums">
        {number}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="mb-1 leading-6 font-semibold text-pretty">{title}</h3>
        {children}
      </div>
    </section>
  );
}

function CodeForm({ disabled, confirmed, onConfirm }: { disabled: boolean; confirmed: boolean; onConfirm: (code: string) => Promise<boolean> }) {
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [wrong, setWrong] = useState(0);
  const [problem, setProblem] = useState("");
  const codeField = useRef<HTMLDivElement>(null);

  async function submit() {
    if (checking || confirmed) return;
    setChecking(true);
    setProblem("");
    try {
      if (await onConfirm(code)) return;
      setWrong((count) => count + 1);
      setProblem(wrong ? "Wrong again. Does your phone set its clock by itself? A wrong clock makes wrong codes." : "That code is not right. Wait for the next one and try it.");
      // So people can type the next one right away.
      setCode("");
      codeField.current?.querySelector("input")?.focus();
    } catch {
      setProblem("We could not check the code. Check your connection and try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <Form className="mt-2 flex flex-col gap-4" onFormSubmit={submit}>
      <Field name="code">
        <FieldLabel className="sr-only">Code from the app</FieldLabel>
        <CodeField ref={codeField} value={code} onValueChange={setCode} autoSubmit required disabled={disabled} readOnly={checking || confirmed} className="max-w-none" />
        {!problem && <FieldError>Enter all 6 numbers.</FieldError>}
      </Field>
      <p role="alert" className="text-pretty text-destructive empty:hidden">
        {problem}
      </p>
      <Button type="submit" loading={checking} disabled={disabled} className="self-start">
        Turn on
      </Button>
      <p role="status" className="sr-only">
        {confirmed && "That code is right."}
      </p>
    </Form>
  );
}
