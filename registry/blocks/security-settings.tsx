"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { Card } from "@/components/presets/card";
import { Checkbox } from "@/components/presets/checkbox";
import { ConfirmButton } from "@/components/presets/confirm-button";
import { Field, FieldError, FieldItem, FieldLabel, Form } from "@/components/presets/field";
import { PasswordField } from "@/components/presets/password-field";
import { PasswordStrength } from "@/components/presets/password-strength";
import { type Device, Devices } from "@/components/presets/security-settings-devices";
import { cn } from "@/lib/utils";

export interface PasswordChange {
  now: string;
  next: string;
  signOutOthers: boolean;
}

export interface SecuritySettingsProps {
  /** Used to warn about a password with the person's own email in it. */
  email: string;
  /** When the password was last changed, in words. */
  passwordChanged: string;
  /** How many recovery codes are left, or null when two-step sign-in is off. */
  recoveryCodes: number | null;
  /** The devices that are signed in to this account. */
  devices: Device[];
  /** Changes the password on your server. Return false when the password they use now is wrong, and throw an error when it did not work. */
  onChangePassword: (change: PasswordChange) => Promise<boolean>;
  /** Throw an error when it did not work, and it stays on. */
  onTurnOffTwoStep: () => Promise<unknown>;
  /** Signs out these devices. Throw an error when it did not work, and they stay. */
  onSignOut: (ids: string[]) => Promise<unknown>;
  /** The page that turns two-step sign-in on. */
  setUpHref: string;
  /** The page with new recovery codes. Without it, there is no link. */
  recoveryCodesHref?: string;
}

const row = "flex flex-wrap items-center gap-x-3.5 gap-y-3";

export function SecuritySettings({ email, passwordChanged, recoveryCodes, devices, onChangePassword, onTurnOffTwoStep, onSignOut, setUpHref, recoveryCodesHref }: SecuritySettingsProps) {
  const [open, setOpen] = useState(false);
  const [changed, setChanged] = useState(passwordChanged);
  const [twoStep, setTwoStep] = useState(recoveryCodes !== null);
  // Signing out the others together with a new password empties the list, so it starts over.
  const [list, setList] = useState({ devices, version: 0 });
  const changeButton = useRef<HTMLButtonElement>(null);
  const setUp = useRef<HTMLAnchorElement>(null);
  const section = useRef<HTMLElement>(null);

  return (
    <Card className="@container w-full max-w-2xl gap-0 divide-y p-0 text-sm">
      <h2 className="px-4 pt-4 pb-4 text-lg font-semibold @lg:px-5">Security</h2>

      <section ref={section} aria-labelledby="security-password" className="p-4 @lg:p-5">
        <Collapsible.Root open={open} onOpenChange={setOpen}>
          <div className={row}>
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-chosen text-chosen-ink @max-xs:hidden">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 15v2M7 10V7.5a5 5 0 0 1 10 0V10M6.5 10h11A1.5 1.5 0 0 1 19 11.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18.5v-7A1.5 1.5 0 0 1 6.5 10Z" />
              </svg>
            </span>
            <div className="min-w-0 flex-1 basis-36">
              <h3 id="security-password" className="font-semibold">
                Password
              </h3>
              <p role="status" className="text-muted-foreground">
                Changed {changed}
              </p>
            </div>
            <Collapsible.Trigger ref={changeButton} render={<Button variant="secondary" size="sm" />}>
              {open ? "Cancel" : "Change"}
              <span className="sr-only"> {open ? "changing the password" : "password"}</span>
            </Collapsible.Trigger>
          </div>
          <Collapsible.Panel className="-mx-1 h-(--collapsible-panel-height) overflow-hidden px-1 transition-[height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
            <PasswordForm
              email={email}
              onSubmit={async (change) => {
                if (!(await onChangePassword(change))) return false;
                setChanged("just now");
                if (change.signOutOthers) setList(({ devices, version }) => ({ devices: devices.filter(({ current }) => current), version: version + 1 }));
                setOpen(false);
                changeButton.current?.focus();
                return true;
              }}
            />
          </Collapsible.Panel>
        </Collapsible.Root>
      </section>

      <section aria-labelledby="security-two-step" className="p-4 @lg:p-5">
        <div className={row}>
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg transition-colors @max-xs:hidden", twoStep ? "bg-green-soft text-green-ink" : "bg-yellow-soft text-yellow-ink")}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10.5 18.5h3M9 3.5h6A1.5 1.5 0 0 1 16.5 5v14a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 19V5A1.5 1.5 0 0 1 9 3.5Z" />
            </svg>
          </span>
          <div className="min-w-0 flex-1 basis-36">
            <h3 id="security-two-step" className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
              Two-step sign-in
              <Badge variant={twoStep ? "green" : "yellow"}>{twoStep ? "On" : "Off"}</Badge>
            </h3>
            <p role="status" className="text-pretty text-muted-foreground">
              {twoStep ? "With an authenticator app" : "A stolen password is enough to get in."}
            </p>
          </div>
          {twoStep ? (
            <ConfirmButton
              action="Turn off"
              problem="Still on"
              aria-label="Turn off two-step sign-in"
              onConfirm={async () => {
                await onTurnOffTwoStep();
                // The button is replaced by the link, so the keyboard goes on there.
                flushSync(() => setTwoStep(false));
                setUp.current?.focus();
              }}
            />
          ) : (
            <a ref={setUp} href={setUpHref} className={buttonVariants({ size: "sm" })}>
              Set up
            </a>
          )}
        </div>
        {twoStep && recoveryCodes !== null && (
          <p className="mt-4 rounded-lg bg-muted px-4 py-3 text-pretty text-muted-foreground">
            <span className="font-medium text-foreground tabular-nums">{recoveryCodes} recovery codes left.</span> They let you in without your phone.{" "}
            {recoveryCodesHref && (
              <a href={recoveryCodesHref} className="-my-0.5 inline-block rounded-sm py-0.5 text-foreground underline underline-offset-4 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2">
                Get new ones
              </a>
            )}
          </p>
        )}
      </section>

      <Devices
        key={list.version}
        devices={list.devices}
        onSignOut={onSignOut}
        onChangePassword={() => {
          setOpen(true);
          section.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        }}
      />
    </Card>
  );
}

function PasswordForm({ email, onSubmit }: { email: string; onSubmit: (change: PasswordChange) => Promise<boolean> }) {
  const [next, setNext] = useState("");
  const [saving, setSaving] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [problem, setProblem] = useState("");
  const now = useRef<HTMLInputElement>(null);

  return (
    <Form<{ now: string; next: string; others?: boolean }>
      className="flex flex-col gap-5 pt-4 pb-1"
      onFormSubmit={async ({ now: current, next, others }) => {
        if (saving) return;
        setSaving(true);
        setProblem("");
        try {
          if (await onSubmit({ now: current, next, signOutOthers: Boolean(others) })) return;
          setWrong(true);
          now.current?.select();
        } catch {
          setProblem("Your password was not changed. Check your connection and try again.");
        } finally {
          setSaving(false);
        }
      }}
    >
      {/* Password managers need to know which account this is. */}
      <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
      <Field name="now" invalid={wrong || undefined}>
        <FieldLabel>Password you use now</FieldLabel>
        {/* It opens because people asked for it, so they can start typing. */}
        <PasswordField autoComplete="current-password" required autoFocus ref={now} onValueChange={() => setWrong(false)} />
        <FieldError match="valueMissing">Enter the password you use now.</FieldError>
        {wrong && <FieldError match>This is not the password you use now.</FieldError>}
      </Field>
      <Field name="next">
        <FieldLabel>New password</FieldLabel>
        <PasswordField autoComplete="new-password" minLength={12} required value={next} onValueChange={setNext} />
        <PasswordStrength password={next} avoid={[email]} />
        <FieldError match="valueMissing">Enter a new password.</FieldError>
        <FieldError match="tooShort">Use at least 12 characters.</FieldError>
      </Field>
      <Field name="others">
        <FieldItem>
          <Checkbox defaultChecked className="mt-px" />
          <FieldLabel className="leading-5 font-normal">Sign out all other devices</FieldLabel>
        </FieldItem>
      </Field>
      <p role="alert" className="text-destructive empty:hidden">
        {problem}
      </p>
      <Button type="submit" loading={saving} className="self-start">
        Change password
      </Button>
    </Form>
  );
}
