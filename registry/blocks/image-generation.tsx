"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ComponentProps, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { SlotPicture } from "@/components/presets/image-generation-picture";
import { type GeneratedPicture, type GeneratePictures, type PictureRound, type PictureShape, type Round, type Slot, useRounds } from "@/components/presets/image-generation-rounds";
import { PromptInput } from "@/components/presets/prompt-input";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface ImageGenerationProps extends Omit<ComponentProps<"div">, "children"> {
  /** Makes the pictures, part by part. Throw an error when it did not work. */
  generate: GeneratePictures;
  /** Saves the picture people want. Throw an error when it did not work. */
  onKeep: (picture: GeneratedPicture) => void | Promise<void>;
  /** Pictures that are already there, oldest first. */
  defaultRounds?: PictureRound[];
  /** Descriptions to start from, while there are no pictures. */
  ideas?: string[];
  placeholder?: string;
}

const shapes: { value: PictureShape; label: string; icon: React.ReactNode }[] = [
  { value: "wide", label: "Wide", icon: <Icon path="M3 7h18v10H3z" /> },
  { value: "square", label: "Square", icon: <Icon path="M5 5h14v14H5z" /> },
  { value: "tall", label: "Tall", icon: <Icon path="M7 3h10v18H7z" /> },
];
const ratios = { wide: "aspect-3/2 w-full", square: "aspect-square h-full", tall: "aspect-3/4 h-full" };

/** Describe a picture, compare four versions in the same place, change one and keep one. */
export function ImageGeneration({ generate, onKeep, defaultRounds = [], ideas = [], placeholder = "Describe a picture", className, ...props }: ImageGenerationProps) {
  const { rounds, busy, add, again, stop } = useRounds(generate, defaultRounds);
  const [at, setAt] = useState(Math.max(defaultRounds.length - 1, 0));
  // The picture on the stage: its place in the round, or the one the round started from.
  const [shown, setShown] = useState<number | "before">(0);
  const [shape, setShape] = useState<PictureShape>("wide");
  const [changing, setChanging] = useState<GeneratedPicture>();
  const [keeping, setKeeping] = useState<{ id: string; is: "saving" | "saved" | "failed" }>();
  const box = useRef<HTMLDivElement>(null);
  const round: Round | undefined = rounds[at];
  const before: Slot | undefined = round?.from && { state: "done", progress: 1, picture: round.from };
  const slot = shown === "before" ? before : round?.slots[shown];
  const picture = slot?.picture;

  function focusBox() {
    box.current?.querySelector("textarea")?.focus();
  }

  function goTo(next: number) {
    setAt(next);
    setShown(0);
  }

  function send({ text }: { text: string }) {
    const prompt = text.trim();
    if (!prompt) return;
    // A changed picture stands beside the old one. A new idea gets four tries.
    add({ prompt, shape: changing && round ? round.shape : shape, from: changing }, changing ? 1 : 4);
    goTo(rounds.length);
    setChanging(undefined);
  }

  async function keep(picture: GeneratedPicture) {
    if (keeping?.is === "saving") return;
    setKeeping({ id: picture.id, is: "saving" });
    try {
      await onKeep(picture);
      setKeeping({ id: picture.id, is: "saved" });
    } catch {
      setKeeping({ id: picture.id, is: "failed" });
    }
  }

  const ready = round?.slots.filter(({ state }) => state === "done").length ?? 0;
  const working = round?.slots.some(({ state }) => state === "working");
  const kept = picture && keeping?.id === picture.id ? keeping.is : undefined;
  return (
    <div data-slot="image-generation" role="group" aria-label="Make pictures" className={cn("@container w-full", className)} {...props}>
      {round && slot && (
        <div className="grid gap-3 @2xl:grid-cols-[minmax(0,1fr)_7rem]">
          <div className="relative grid aspect-3/2 place-items-center overflow-hidden rounded-2xl bg-muted">
            {/* All of them stay in place, so switching between two shows every small difference. */}
            {[before, ...round.slots].map((item, index) => {
              const place = index === 0 ? "before" : index - 1;
              return (
                item && (
                  <div key={`${round.id} ${place}`} aria-hidden={place !== shown || undefined} className={cn("col-start-1 row-start-1 max-h-full max-w-full", ratios[round.shape], place !== shown && "invisible")}>
                    <SlotPicture slot={item} className="size-full" />
                  </div>
                )
              );
            })}
            {slot.state === "working" && (
              <p className="absolute start-3 bottom-3 rounded-full bg-popover px-3 py-1.5 text-xs font-medium tabular-nums shadow-sm">
                <TextShimmer>{slot.progress > 0 ? `Drawing, ${Math.round(slot.progress * 100)}%` : "Starting"}</TextShimmer>
              </p>
            )}
            {(slot.state === "failed" || slot.state === "stopped") && shown !== "before" && (
              <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 p-4 text-center text-sm">
                <p className="text-muted-foreground">{slot.state === "stopped" ? "You stopped this one." : "This one did not work."}</p>
                <Button size="sm" variant="secondary" onClick={() => again(round, shown)}>
                  Try again
                </Button>
              </div>
            )}
          </div>
          <RadioGroup
            aria-label="Versions"
            value={shown}
            onValueChange={(value) => setShown(value as number | "before")}
            className={cn("grid auto-cols-[calc((100%-1.5rem)/4)] grid-flow-col gap-2 @2xl:auto-cols-fr @2xl:auto-rows-[calc((100%-1.5rem)/4)] @2xl:grid-flow-row")}
          >
            {[before, ...round.slots].map((item, index) => {
              if (!item) return null;
              const name = index === 0 ? "Before" : before ? "After" : `Version ${index}`;
              return (
                <Radio.Root
                  key={index}
                  value={index === 0 ? "before" : index - 1}
                  aria-label={`${name}${item.state === "done" ? "" : item.state === "working" ? ", not ready yet" : ", did not work"}`}
                  className="group relative aspect-square min-h-0 cursor-pointer rounded-xl outline-offset-2 outline-ring focus-visible:outline-2 @2xl:aspect-auto"
                >
                  <SlotPicture slot={item} small className="size-full rounded-xl" />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl border-2 border-foreground opacity-0 ring-2 ring-background transition-opacity duration-150 ring-inset group-data-checked:opacity-100 motion-reduce:transition-none"
                  />
                  {before && (
                    <span aria-hidden="true" className="absolute start-1.5 bottom-1.5 rounded-full bg-popover px-2 py-0.5 text-xs font-medium shadow-sm">
                      {name}
                    </span>
                  )}
                </Radio.Root>
              );
            })}
          </RadioGroup>
          <div className="flex min-h-9 min-w-0 flex-wrap items-center gap-x-3 gap-y-2 @2xl:col-span-2">
            {rounds.length > 1 && (
              <div className="-ms-2 flex items-center text-xs text-muted-foreground tabular-nums">
                <Button size="icon" variant="ghost" className="size-8" aria-label="Earlier pictures" disabled={at === 0} focusableWhenDisabled onClick={() => goTo(at - 1)}>
                  <Icon path="m15 6-6 6 6 6" className="rtl:-scale-x-100" />
                </Button>
                {at + 1} of {rounds.length}
                <Button size="icon" variant="ghost" className="size-8" aria-label="Later pictures" disabled={at === rounds.length - 1} focusableWhenDisabled onClick={() => goTo(at + 1)}>
                  <Icon path="m9 6 6 6-6 6" className="rtl:-scale-x-100" />
                </Button>
              </div>
            )}
            <p title={round.prompt} className="line-clamp-2 min-w-40 flex-1 text-sm text-pretty text-muted-foreground">
              {round.prompt}
            </p>
            {picture && (
              <div className="flex gap-2 @max-md:w-full @max-md:*:flex-1">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setChanging(picture);
                    focusBox();
                  }}
                >
                  Change this one
                </Button>
                <Button loading={kept === "saving"} disabled={kept === "saved"} focusableWhenDisabled onClick={() => keep(picture)}>
                  {kept === "saved" && <Icon path="M20 6 9 17l-5-5" />}
                  {kept === "saved" ? "Kept" : "Keep"}
                </Button>
              </div>
            )}
          </div>
          {kept === "failed" && (
            <p role="alert" className="text-end text-sm text-destructive @2xl:col-span-2">
              The picture was not kept. Try again.
            </p>
          )}
        </div>
      )}

      {!round && ideas.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-2">
          {ideas.map((idea) => (
            <li key={idea}>
              <Button variant="secondary" className="h-auto pointer-coarse:min-h-9 min-h-8 rounded-full py-2 whitespace-normal" onClick={() => send({ text: idea })}>
                {idea}
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div
        ref={box}
        className={cn((round || ideas.length > 0) && "mt-4")}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !changing) return;
          event.stopPropagation();
          setChanging(undefined);
        }}
      >
        <PromptInput label={changing ? "What should be different?" : placeholder} placeholder={changing ? "What should be different?" : placeholder} busy={busy} onStop={stop} onSend={send}>
          {changing ? (
            <span className="flex min-w-0 items-center gap-2 rounded-full bg-chosen py-1 ps-1 pe-1 text-xs font-medium text-chosen-ink motion-safe:transition-[opacity,scale] motion-safe:duration-200 motion-safe:starting:scale-95 motion-safe:starting:opacity-0">
              <img src={changing.small ?? changing.url} alt="" className="size-7 shrink-0 rounded-full object-cover" />
              <span className="truncate">Changing this picture</span>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Start a new picture instead"
                className="size-7 rounded-full"
                onClick={() => {
                  setChanging(undefined);
                  focusBox();
                }}
              >
                <Icon path="M17 7 7 17M7 7l10 10" className="size-3.5" />
              </Button>
            </span>
          ) : (
            <SegmentedControl aria-label="Shape" iconOnly options={shapes} value={shape} onValueChange={setShape} />
          )}
        </PromptInput>
      </div>
      <p role="status" className="sr-only">
        {round && (working ? `${ready} of ${round.slots.length} pictures are ready` : ready > 0 && `${ready} ${ready === 1 ? "picture is" : "pictures are"} ready`)}
      </p>
    </div>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={cn("size-4", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
