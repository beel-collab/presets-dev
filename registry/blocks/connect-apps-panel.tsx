"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { type ReactNode, type Ref, useId, useRef, useState } from "react";
import { Alert } from "@/components/presets/alert";
import { Button } from "@/components/presets/button";
import { AppMark, type AppSetting, type ConnectableApp, type Connection, LinkPicture, type LinkState, type SettingValue } from "@/components/presets/connect-apps-parts";
import { DrawerBody, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Switch } from "@/components/presets/switch";
import { cn } from "@/lib/utils";

/** Before the visit, during it, how it ended, and later the settings and the question before disconnecting. */
export type PanelView = "ask" | "visit" | "cancelled" | "refused" | "failed" | "settings" | "leave";

interface ConnectPanelProps {
  app: ConnectableApp;
  owner: string;
  view: PanelView;
  connection?: Connection;
  /** It was connected a moment ago. */
  fresh: boolean;
  /** Why the other app said no. */
  reason?: string;
  leaving: "idle" | "busy" | "failed";
  titleRef: Ref<HTMLHeadingElement>;
  onVisit: () => void;
  onClose: () => void;
  onView: (view: PanelView) => void;
  onSave: (id: string, value: SettingValue) => Promise<unknown>;
  onLeave: () => void;
}

const pictures: Partial<Record<PanelView, LinkState>> = { ask: "apart", visit: "waiting", cancelled: "broken", refused: "broken", failed: "broken", settings: "together" };

export function ConnectPanel({ app, owner, view, connection, fresh, reason, leaving, titleRef, onVisit, onClose, onView, onSave, onLeave }: ConnectPanelProps) {
  const { name } = app;
  const picture = view === "settings" && !fresh ? undefined : pictures[view];
  const words: Record<PanelView, [title: string, text: string]> = {
    ask: [`Connect ${name}`, app.description],
    visit: [`Waiting for ${name}`, app.visit?.waiting ?? "Sign in there and allow the connection. This page goes on by itself."],
    cancelled: ["You stopped before the end", "Nothing changed. You can try again when you like."],
    refused: [`${name} said no`, reason ?? "It did not say why. Try again, or use another account there."],
    failed: ["That didn’t work", `We could not reach ${name}. Nothing changed. Try again in a moment.`],
    settings: fresh ? [`${name} is connected`, "This is how it starts. Change what you like."] : [name, connection ? `${connection.account}\nConnected by ${connection.by}, ${connection.since}` : ""],
    leave: [`Disconnect ${name}?`, "It stops at once, for everyone in your team."],
  };
  const [title, text] = words[view];
  const ended = view === "cancelled" || view === "refused" || view === "failed";

  return (
    <>
      <DrawerHeader className={picture ? "sr-only" : "gap-3 pb-4"}>
        {!picture && <AppMark app={app} />}
        {!picture && <Words title={title} text={text} titleRef={titleRef} />}
      </DrawerHeader>
      <DrawerBody className={cn("flex flex-col gap-6 text-sm", picture && "max-sm:pt-11")}>
        {picture && (
          <>
            <LinkPicture app={app} owner={owner} state={picture} />
            <Words title={title} text={text} titleRef={titleRef} className="-mt-1 text-center" />
          </>
        )}
        {view === "ask" && <Agreement app={app} owner={owner} />}
        {view === "ask" && <p className="text-pretty text-muted-foreground">{app.visit?.before ?? `You sign in at ${name} next. We never see your password there.`} You can disconnect at any time.</p>}
        {view === "settings" && connection && (
          <>
            {connection.problem && (
              <Alert type="warning" title={connection.problem}>
                Your settings are still here.
              </Alert>
            )}
            <div className="flex flex-col divide-y rounded-xl border">
              {app.settings.map((setting) => (
                <SettingRow key={setting.id} setting={setting} value={connection.values[setting.id]} onSave={(value) => onSave(setting.id, value)} />
              ))}
            </div>
            {!fresh && (
              <Collapsible.Root>
                <Collapsible.Trigger className="group -mx-2 flex h-8 pointer-coarse:h-9 cursor-pointer items-center gap-2 rounded-(--radius-button) px-2 font-medium outline-ring focus-visible:outline-2">
                  What it sees and does
                  <svg viewBox="0 0 24 24" className="size-4 text-muted-foreground transition-transform duration-200 group-data-panel-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </Collapsible.Trigger>
                <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
                  <div className="pt-3">
                    <Agreement app={app} owner={owner} />
                  </div>
                </Collapsible.Panel>
              </Collapsible.Root>
            )}
          </>
        )}
        {view === "leave" && (
          <div className="flex flex-col gap-5">
            <Points title="What stops" kind="no" points={app.stops} />
            <Points title="What stays" kind="yes" points={[app.stays]} />
            <p role="alert" className="text-destructive empty:hidden">
              {leaving === "failed" && `${name} is still connected. Try again.`}
            </p>
          </div>
        )}
      </DrawerBody>
      <DrawerFooter className="[&>button]:max-sm:h-11">
        {view === "ask" || ended ? (
          <>
            <Button variant="secondary" onClick={onClose}>
              {ended ? "Close" : "Cancel"}
            </Button>
            <Button className="max-sm:flex-1" onClick={onVisit}>
              {ended ? "Try again" : (app.visit?.button ?? `Go to ${name}`)}
            </Button>
          </>
        ) : view === "visit" ? (
          <Button variant="secondary" className="max-sm:flex-1" onClick={() => onView("cancelled")}>
            Cancel
          </Button>
        ) : view === "settings" ? (
          <>
            {!fresh && (
              <Button variant="ghost" className="-ml-2 mr-auto px-3 text-destructive" onClick={() => onView("leave")}>
                Disconnect
              </Button>
            )}
            {connection?.problem ? <Button onClick={onVisit}>Connect again</Button> : <Button className={cn(fresh && "max-sm:flex-1")} onClick={onClose}>Done</Button>}
          </>
        ) : (
          <>
            <Button variant="secondary" disabled={leaving === "busy"} onClick={() => onView("settings")}>
              Keep it
            </Button>
            <Button variant="destructive" loading={leaving === "busy"} onClick={onLeave}>
              Disconnect
            </Button>
          </>
        )}
      </DrawerFooter>
    </>
  );
}

function Words({ title, text, titleRef, className }: { title: string; text: string; titleRef: Ref<HTMLHeadingElement>; className?: string }) {
  return (
    <div key={title} className={cn("transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0", className)}>
      <DrawerTitle ref={titleRef} tabIndex={-1} className="text-xl outline-none wrap-anywhere">
        {title}
      </DrawerTitle>
      <DrawerDescription className="mt-1 text-pretty whitespace-pre-line wrap-anywhere">{text}</DrawerDescription>
    </div>
  );
}

function Agreement({ app, owner }: { app: ConnectableApp; owner: string }) {
  return (
    <div className="flex flex-col gap-5">
      <Points title={`What ${app.name} gets from ${owner}`} kind="yes" points={app.gets} />
      <Points title="What it may do here" kind="yes" points={app.may} />
      <Points title="What it never does" kind="no" points={[app.never]} />
    </div>
  );
}

function Points({ title, kind, points }: { title: string; kind: "yes" | "no"; points: string[] }) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="font-semibold wrap-anywhere">
        {title}
      </h3>
      <ul className="mt-2 flex flex-col gap-1.5">
        {points.map((point) => (
          <li key={point} className="flex gap-2.5">
            <svg viewBox="0 0 24 24" className={cn("mt-0.5 size-4 shrink-0", kind === "yes" ? "text-success" : "text-muted-foreground")} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={kind === "yes" ? "M20 6 9 17l-5-5" : "M18 6 6 18M6 6l12 12"} />
            </svg>
            <span className="min-w-0 text-pretty">{point}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Shows the new value at once, and goes back when it was not saved. */
function SettingRow({ setting, value: saved, onSave }: { setting: AppSetting; value?: SettingValue; onSave: (value: SettingValue) => Promise<unknown> }) {
  const id = useId();
  const [pending, setPending] = useState<SettingValue>();
  const [failed, setFailed] = useState(false);
  const last = useRef(0);
  const { label, description, options } = setting;
  const value = pending ?? saved;

  async function change(next: SettingValue) {
    const mine = ++last.current;
    setPending(next);
    setFailed(false);
    try {
      await onSave(next);
    } catch {
      // A newer change of the same setting wins.
      if (mine === last.current) setFailed(true);
    }
    if (mine === last.current) setPending(undefined);
  }

  let control: ReactNode;
  if (options) {
    control = (
      <Select items={options} value={String(value ?? "")} onValueChange={(next) => next !== null && change(next)}>
        <SelectTrigger aria-labelledby={id} className="w-36 max-w-full">
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  } else {
    control = <Switch aria-labelledby={id} aria-describedby={description && `${id}-more`} checked={value === true} onCheckedChange={change} />;
  }

  return (
    <div className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
      <div className="min-w-0 flex-1 basis-32">
        <p id={id} className="font-medium wrap-anywhere">
          {label}
        </p>
        {description && (
          <p id={`${id}-more`} className="text-pretty text-muted-foreground">
            {description}
          </p>
        )}
        <p role="alert" className="text-destructive empty:hidden">
          {failed && "That didn’t save. Try again."}
        </p>
      </div>
      {control}
    </div>
  );
}
