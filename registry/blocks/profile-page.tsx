"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { AvatarUpload, type AvatarUploadProps } from "@/components/presets/avatar-upload";
import { Card } from "@/components/presets/card";
import { Field, FieldDescription, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { PhoneInput } from "@/components/presets/phone-input";
import { ChangesBar, LeaveDialog, useDraft } from "@/components/presets/profile-page-changes";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { cn } from "@/lib/utils";

export interface Profile {
  name: string;
  /** What this person does, such as "Engineering lead". */
  role: string;
  email: string;
  /** The international number, such as "+4915155502118". Empty text when there is none. */
  phone: string;
  language: string;
}

/** What is wrong with a field, such as { email: "Someone else uses this email." } */
export type ProfileProblems = Partial<Record<keyof Profile, string>>;

export interface ProfilePageProps {
  /** The saved profile. */
  profile: Profile;
  photo?: string | null;
  /** The languages your product speaks, each written in its own language. value is a code such as "en". */
  languages: { value: string; label: string }[];
  /** Saves the profile. Return the problems of single fields, or throw an error when nothing was saved. */
  onSave: (profile: Profile) => Promise<ProfileProblems | void>;
  /** Sends the square photo to your server, and returns its address there. */
  onUploadPhoto: AvatarUploadProps["upload"];
  /** Saves which photo belongs to the profile: the address from onUploadPhoto, or null when people remove it. Throw an error when it did not work. */
  onPhotoChange: (photo: string | null) => Promise<unknown>;
}

const isSame = (a: Profile, b: Profile) => (Object.keys(a) as (keyof Profile)[]).every((key) => a[key] === b[key]);

export function ProfilePage({ profile, photo: firstPhoto = null, languages, onSave, onUploadPhoto, onPhotoChange }: ProfilePageProps) {
  const [saved, setSaved] = useState(profile);
  // Another profile from outside. What people are changing stays.
  const [loaded, setLoaded] = useState(profile);
  if (!isSame(loaded, profile)) {
    setLoaded(profile);
    setSaved(profile);
  }
  const [photo, setPhoto] = useState(firstPhoto);
  const [photoFailed, setPhotoFailed] = useState(false);
  /** The photo that your server has, and the line that changes of it wait in. */
  const keptPhoto = useRef(firstPhoto);
  const photoLine = useRef(Promise.resolve());
  const { draft, wasKept, setDraft } = useDraft<Profile>(`profile ${profile.email}`);
  const [problems, setProblems] = useState<ProfileProblems>({});
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const form = useRef<HTMLFormElement>(null);
  const formId = useId();
  const title = useRef<HTMLHeadingElement>(null);
  /** What to do after saving, when people were on their way to another page. */
  const goOn = useRef<(() => void) | null>(null);

  const values = { ...saved, ...draft };
  const changed = (Object.keys(saved) as (keyof Profile)[]).filter((key) => values[key] !== saved[key]);

  useEffect(() => {
    if (state !== "saved") return;
    const timer = setTimeout(() => setState("idle"), 1600);
    return () => clearTimeout(timer);
  }, [state]);

  function change(key: keyof Profile, value: string) {
    setDraft((now) => ({ ...now, [key]: value }));
    setProblems((all) => ({ ...all, [key]: undefined }));
    if (state !== "saving") setState("idle");
  }

  function undoAll() {
    setDraft(() => ({}));
    setProblems({});
    setState("idle");
    title.current?.focus();
  }

  function changePhoto(next: string | null) {
    setPhoto(next);
    setPhotoFailed(false);
    photoLine.current = photoLine.current.then(async () => {
      try {
        await onPhotoChange(next);
        keptPhoto.current = next;
      } catch {
        // A newer photo wins.
        setPhoto((now) => (now === next ? keptPhoto.current : now));
        setPhotoFailed(true);
      }
    });
  }

  async function save() {
    if (state === "saving" || changed.length === 0) return;
    const sent = { ...values, name: values.name.trim(), role: values.role.trim() };
    setState("saving");
    setProblems({});
    try {
      const wrong = await onSave(sent);
      if (wrong && Object.values(wrong).some(Boolean)) {
        setProblems(wrong);
        setState("idle");
        goOn.current = null;
        return;
      }
    } catch {
      setState("failed");
      goOn.current = null;
      return;
    }
    setSaved(sent);
    // People may have typed on while it was saved. Those changes stay.
    setDraft((now) => Object.fromEntries(Object.entries(now).filter(([key, value]) => value !== values[key as keyof Profile])));
    setState("saved");
    // The bar goes away, so the keyboard goes on from the title.
    if (document.activeElement?.closest("[data-slot=changes-bar]")) title.current?.focus({ preventScroll: true });
    goOn.current?.();
    goOn.current = null;
  }

  /** The label, and a way back to what was saved. */
  const label = (key: keyof Profile, text: string) => (
    <div className="flex min-h-5 w-full items-center gap-4">
      <FieldLabel className="shrink-0">{text}</FieldLabel>
      {changed.includes(key) && (
        <button
          type="button"
          onClick={(event) => {
            const field = event.currentTarget.closest("[data-slot=field]");
            change(key, saved[key]);
            field?.querySelector<HTMLElement>("input:not([aria-hidden]), [role=combobox]")?.focus();
          }}
          className="ml-auto h-6 min-w-0 cursor-pointer truncate rounded-(--radius-button) text-xs text-muted-foreground outline-ring transition-opacity hover:text-foreground focus-visible:outline-2 motion-reduce:transition-none starting:opacity-0"
        >
          {saved[key] ? `Back to ${languages.find(({ value }) => key === "language" && value === saved[key])?.label ?? saved[key]}` : "Leave empty"}
        </button>
      )}
    </div>
  );

  return (
    <Card className="@container w-full max-w-4xl gap-0 p-0 text-sm">
      <Form<Record<string, string>> ref={form} id={formId} errors={problems} onFormSubmit={save} className="divide-y **:scroll-mb-28">
        <div className="px-4 pt-4 pb-4 @2xl:px-5">
          <h2 ref={title} tabIndex={-1} className="text-lg font-semibold outline-none">
            Your profile
          </h2>
          <p className="mt-0.5 text-pretty text-muted-foreground">A Save button comes up after a change. A new photo is saved right away.</p>
        </div>
        <Part
          title="You"
          aside={
            <div>
              <p className="text-muted-foreground">This is how your team sees you.</p>
              <div className="mt-4 hidden @2xl:flex items-center gap-3 rounded-lg bg-muted p-3">
                <Avatar name={values.name.trim() || "?"} src={photo ?? undefined} />
                <div className="min-w-0">
                  <p className={cn("truncate font-semibold", !values.name.trim() && "text-muted-foreground")}>{values.name.trim() || "No name"}</p>
                  <p className="truncate text-muted-foreground">{values.role.trim() || "No role"}</p>
                </div>
              </div>
            </div>
          }
        >
          <Field name="photo">
            {/* The button also stands beside the photo on a phone, except while people crop. */}
            <AvatarUpload
              size={88}
              className="[&>.flex:first-child]:flex-row [&>.flex:first-child]:items-center [&>.flex:first-child]:gap-5"
              upload={onUploadPhoto}
              value={photo}
              onValueChange={changePhoto}
              fallback={values.name.trim() ? <Avatar name={values.name} className="size-full text-3xl" /> : undefined}
            />
            <FieldError match="customError" />
            {photoFailed && (
              <p role="alert" className="text-destructive">
                Your photo was not changed. Check your connection and try again.
              </p>
            )}
          </Field>
          <Field name="name">
            {label("name", "Name")}
            <Input autoComplete="name" required maxLength={80} value={values.name} onValueChange={(value) => change("name", value)} />
            <FieldError match="valueMissing">Enter your name.</FieldError>
            <FieldError match={Boolean(problems.name)}>{problems.name}</FieldError>
          </Field>
          <Field name="role">
            {label("role", "Role")}
            <Input autoComplete="organization-title" maxLength={80} value={values.role} onValueChange={(value) => change("role", value)} />
            <FieldDescription>What you do, in your own words.</FieldDescription>
            <FieldError match={Boolean(problems.role)}>{problems.role}</FieldError>
          </Field>
        </Part>
        <Part title="Contact" aside={<p className="text-muted-foreground">Only your team can see this.</p>}>
          <Field name="email">
            {label("email", "Email")}
            <Input type="email" autoComplete="email" required value={values.email} onValueChange={(value) => change("email", value)} />
            <FieldError match="valueMissing">Enter your email.</FieldError>
            <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
            <FieldError match={Boolean(problems.email)}>{problems.email}</FieldError>
            {changed.includes("email") && <FieldDescription>You sign in with the new email from then on.</FieldDescription>}
          </Field>
          <Field name="phone">
            {label("phone", "Phone")}
            <PhoneInput value={values.phone} onValueChange={(value) => change("phone", value)} />
            <FieldError match="patternMismatch">This number is too short or too long.</FieldError>
            <FieldError match={Boolean(problems.phone)}>{problems.phone}</FieldError>
          </Field>
        </Part>
        <Part title="App" aside={<p className="text-muted-foreground">Also for the emails you get.</p>}>
          <Field name="language">
            {label("language", "Language")}
            <Select items={languages} value={values.language} onValueChange={(value) => value && change("language", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map(({ value, label }) => (
                  <SelectItem key={value} value={value} lang={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError match={Boolean(problems.language)}>{problems.language}</FieldError>
          </Field>
        </Part>
      </Form>
      <ChangesBar
        count={changed.length}
        state={state}
        wasKept={wasKept}
        onUndo={undoAll}
        form={formId}
      />
      <LeaveDialog
        active={changed.length > 0}
        onSave={(go) => {
          goOn.current = go;
          form.current?.requestSubmit();
        }}
        onLeave={() => setDraft(() => ({}))}
      />
    </Card>
  );
}

function Part({ title, aside, children }: { title: string; aside: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid gap-x-10 gap-y-5 px-4 py-4 @2xl:grid-cols-[15rem_minmax(0,1fr)] @2xl:p-5">
      <div className="min-w-0">
        <h3 className="font-semibold">{title}</h3>
        {aside}
      </div>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </section>
  );
}
