"use client";

import { useRef, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface Device {
  id: string;
  kind: "laptop" | "phone" | "tablet";
  name: string;
  /** Where and when it was last used, in words. */
  place: string;
  seen: string;
  /** The one people are using now. It cannot be signed out here. */
  current?: boolean;
  /** Signed in for the first time a short while ago. */
  isNew?: boolean;
}

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));
const count = (number: number) => `${number} ${number === 1 ? "device" : "devices"}`;

// The body, then the place of the screen: x, y, width, height.
const shapes = {
  laptop: { body: "M9 27V9.5A2.5 2.5 0 0 1 11.5 7h25A2.5 2.5 0 0 1 39 9.500V27M5 30.500h38", screen: [12, 10, 24, 15] },
  phone: { body: "M19.5 4h9A2.5 2.5 0 0 1 31 6.500v23a2.5 2.5 0 0 1-2.5 2.500h-9a2.5 2.5 0 0 1-2.5-2.500v-23A2.5 2.5 0 0 1 19.5 4Z", screen: [19.5, 6.5, 9, 23] },
  tablet: { body: "M15.5 4h17A2.5 2.5 0 0 1 35 6.500v23a2.5 2.5 0 0 1-2.5 2.500h-17a2.5 2.5 0 0 1-2.5-2.500v-23A2.5 2.5 0 0 1 15.5 4Z", screen: [15.5, 6.5, 17, 23] },
};

/** A small drawing. When the device is signed out, its screen turns off like a real one: first to a line, then to nothing. */
function DeviceArt({ kind, current, off }: Pick<Device, "kind" | "current"> & { off: boolean }) {
  const { body, screen } = shapes[kind];
  const [x, y, width, height] = screen;
  return (
    <svg viewBox="0 0 48 36" className={cn("h-9 w-10 shrink-0 transition-colors duration-500 @max-sm:w-7", off ? "text-muted-foreground" : current ? "text-chosen-ink" : "text-foreground/70")} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={body} />
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="1"
        stroke="none"
        className={cn(
          "origin-center fill-current transition-[scale,opacity] duration-[180ms,320ms] ease-out [transform-box:fill-box] motion-reduce:transition-none",
          current ? "opacity-100" : "opacity-30",
          off && "scale-y-[0.05] opacity-0 delay-[0ms,120ms]",
        )}
      />
    </svg>
  );
}

export function Devices({ devices: first, onSignOut, onChangePassword }: { devices: Device[]; onSignOut: (ids: string[]) => Promise<unknown>; onChangePassword: () => void }) {
  const [devices, setDevices] = useState(first);
  const [busy, setBusy] = useState<string[]>([]);
  const [off, setOff] = useState<string[]>([]);
  const [leaving, setLeaving] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [news, setNews] = useState("");
  /** A new device was signed out. If it was a stranger, they may still know the password. */
  const [warn, setWarn] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const others = devices.filter(({ id, current }) => !current && !off.includes(id));

  async function signOut(list: Device[]) {
    const ids = list.map(({ id }) => id);
    setError("");
    setBusy((all) => [...all, ...ids]);
    try {
      await onSignOut(ids);
    } catch {
      setBusy((all) => all.filter((id) => !ids.includes(id)));
      return setError(`${ids.length > 1 ? "The devices are" : `${list[0].name} is`} still signed in. Try again.`);
    }
    if (list.some(({ isNew }) => isNew)) setWarn(true);
    setNews(ids.length > 1 ? `${count(ids.length)} signed out.` : `${list[0].name} signed out.`);
    // The pressed button goes away with its row, so the keyboard continues from the title.
    title.current?.focus({ preventScroll: true });
    // One screen after the other.
    for (const id of ids) {
      setOff((all) => [...all, id]);
      await wait(140);
    }
    await wait(700);
    setLeaving((all) => [...all, ...ids]);
    await wait(300);
    setDevices((all) => all.filter(({ id }) => !ids.includes(id)));
    setBusy((all) => all.filter((id) => !ids.includes(id)));
  }

  return (
    <section aria-labelledby="security-devices" className="p-4 @lg:p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 basis-36">
          <h3 ref={title} id="security-devices" tabIndex={-1} className="font-semibold outline-none">
            Devices
          </h3>
          <p className="text-muted-foreground">{others.length > 0 ? "Sign out the ones you no longer use." : "You are only signed in here."}</p>
        </div>
        {others.length > 1 && (
          <Button variant="secondary" size="sm" loading={others.every(({ id }) => busy.includes(id))} onClick={() => signOut(others.filter(({ id }) => !busy.includes(id)))}>
            Sign out {others.length} others
          </Button>
        )}
      </div>
      <ul className="mt-3">
        {devices.map((device) => {
          const isOff = off.includes(device.id);
          return (
            <li
              key={device.id}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                leaving.includes(device.id) ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]",
              )}
            >
              <div className="min-h-0 min-w-0 overflow-y-clip">
                <div className="flex items-center gap-2 py-3 @sm:gap-3.5">
                  <DeviceArt kind={device.kind} current={device.current} off={isOff} />
                  <div className={cn("min-w-0 flex-1 transition-colors duration-300", isOff && "text-muted-foreground")}>
                    <p className="font-medium wrap-anywhere">
                      {device.name}{" "}
                      {/* It flows with the name, so it is always right behind it. */}
                      {device.isNew && !isOff && <Badge variant="yellow" className="-my-1 ms-1 align-middle @max-sm:px-1.5">New</Badge>}
                    </p>
                    <p className="text-pretty text-muted-foreground">{isOff ? (
                        "Signed out"
                      ) : device.current ? (
                        `This device, ${device.place}`
                      ) : (
                        <>
                          {device.place}, <span className="inline-block">{device.seen}</span>
                        </>
                      )}</p>
                  </div>
                  {!device.current && !isOff && (
                    <Button variant="secondary" size="sm" loading={busy.includes(device.id)} aria-label={`Sign out ${device.name}, ${device.place}`} onClick={() => signOut([device])}>
                      Sign out
                    </Button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p role="alert" className="text-destructive empty:hidden">
        {error}
      </p>
      <p role="status" className="sr-only">
        {news}
      </p>
      {warn && (
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg bg-yellow-soft px-4 py-3 text-yellow-ink">
          <p className="min-w-40 flex-1 text-pretty">Was that device not yours? Then someone may know your password.</p>
          <Button
            size="sm"
            onClick={() => {
              setWarn(false);
              onChangePassword();
            }}
          >
            Change password
          </Button>
        </div>
      )}
    </section>
  );
}
