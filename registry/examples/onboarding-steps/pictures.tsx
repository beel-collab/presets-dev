import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { photos } from "@/registry/examples/cover-flow/photos";
import { type App, AppLogo } from "@/registry/examples/logos/app-logo";

// Small pieces of the app, over a photo. The words of each step say the same, so screen readers skip them.

function Scene({ photo, children }: { photo: string; children: ReactNode }) {
  return (
    <div aria-hidden="true" className="relative grid size-full place-items-center p-4 text-sm">
      <img src={photo} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="relative w-full max-w-68 rounded-xl bg-card p-1.5 text-card-foreground shadow-xl transition-[translate,opacity] delay-100 duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none in-data-[step=after]:translate-y-4 in-data-[step=after]:opacity-0">{children}</div>
    </div>
  );
}

function Line({ icon, name, about, end }: { icon?: ReactNode; name: string; about?: string; end?: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2">
      {icon}
      <div className="min-w-0 flex-1 leading-5">
        <p className="truncate font-medium">{name}</p>
        {about && <p className="truncate text-xs text-muted-foreground">{about}</p>}
      </div>
      {end}
    </div>
  );
}

const tile = (app: App) => (
  <span className="grid size-8 shrink-0 place-items-center rounded-md border">
    <AppLogo app={app} />
  </span>
);

const Check = ({ on = true, className }: { on?: boolean; className?: string }) => (
  <span className={cn("grid size-4.5 shrink-0 place-items-center rounded-full", on ? "bg-primary text-primary-foreground" : "border border-input", className)}>
    {on && (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="size-2.5">
        <path d="M5 12.5 10 17.5 19.5 7" />
      </svg>
    )}
  </span>
);

export function ConnectPicture() {
  return (
    <Scene photo={photos.lake(640, 720)}>
      <div className="flex items-center gap-2 border-b px-2.5 pt-1.5 pb-2.5 font-semibold">
        <AppLogo app="github" /> Repositories
      </div>
      <div className="pt-1">
        <Line name="presets/web" about="Updated 4 minutes ago" end={<Check />} />
        <Line name="presets/api" about="Updated 2 hours ago" end={<Check />} />
        <Line name="presets/handbook" about="Updated last week" end={<Check on={false} />} />
      </div>
    </Scene>
  );
}

export function AgentsPicture() {
  return (
    <Scene photo={photos.dune(640, 720)}>
      <Line icon={tile("claude-code")} name="Claude Code" about="Fixes bugs" end={<Check />} />
      <Line icon={tile("codex")} name="Codex" about="Writes tests" end={<Check />} />
      <Line icon={tile("cursor")} name="Cursor" about="Builds screens" end={<Check on={false} />} />
      <Line icon={tile("github-copilot")} name="GitHub Copilot" about="Reviews changes" end={<Check />} />
    </Scene>
  );
}

export function TellPicture() {
  return (
    <Scene photo={photos.forest(640, 720)}>
      <div className="flex items-center gap-2 border-b px-2.5 pt-1.5 pb-2.5 font-semibold">
        <AppLogo app="slack" /> #engineering
      </div>
      <div className="flex items-start gap-2.5 px-2.5 py-3">
        {tile("claude-code")}
        <div className="min-w-0 leading-5">
          <p>
            <span className="font-semibold">Claude Code</span> <span className="text-xs text-muted-foreground">9:41 AM</span>
          </p>
          <p className="text-pretty">The sign-in fix is ready. All 148 tests pass. Can you look at it?</p>
          <p className="mt-2 flex gap-1.5 text-xs font-medium">
            <span className="rounded-(--radius-button) bg-primary px-2.5 py-1 text-primary-foreground">Open</span>
            <span className="rounded-(--radius-button) bg-secondary px-2.5 py-1">Later</span>
          </p>
        </div>
      </div>
    </Scene>
  );
}

export function ReadyPicture() {
  return (
    <Scene photo={photos.aurora(640, 720)}>
      <div className="border-b pb-1">
        <Line icon={tile("claude-code")} name="Update the README" about="Working for 12 seconds" />
      </div>
      <ul className="space-y-2.5 px-2.5 py-3">
        {["Read the repository", "Find what is out of date", "Write the change"].map((step, index) => (
          <li key={step} className={cn("flex items-center gap-2.5", index === 2 && "text-muted-foreground")}>
            <Check on={index < 2} className={index < 2 ? "bg-success" : undefined} />
            {step}
          </li>
        ))}
      </ul>
    </Scene>
  );
}
