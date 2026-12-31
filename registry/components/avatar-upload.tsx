"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { type ComponentProps, type ReactNode, type RefObject, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { useFileDrop } from "@/components/presets/file-drop";
import { coverSize, cropPhoto, maxZoom, openPhoto, type Photo, usePhotoPosition } from "@/components/presets/photo-crop";
import { useFormReset } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface AvatarUploadProps {
  /**
   * Sends the finished square photo to your server and returns its address.
   * Stop when the signal says so, and call onProgress with 0 to 1.
   */
  upload: (file: File, options: { signal: AbortSignal; onProgress: (share: number) => void }) => Promise<string>;
  /** The address of the photo. Null when there is none. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with the new address after saving, and with null after removing. */
  onValueChange?: (value: string | null) => void;
  /**
   * The address of a photo to start with, such as the one from the service people signed in with.
   * It opens ready to be moved and saved. Its server has to allow your website to read it.
   */
  startWith?: string;
  /** Shows when there is no photo, such as the initials of a person. */
  fallback?: ReactNode;
  /** Width of the circle in pixels. */
  size?: number;
  /** The largest width of the saved photo in pixels. */
  outputSize?: number;
  /** The largest photo people can choose, in megabytes. */
  maxMegabytes?: number;
  /** The form field name. A Field's name works too. */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

/** The circle is larger while people move the photo, and a part of the photo around it stays in view. */
const [largeCircle, around] = [184, 24];

type Status = { state: "idle" | "moving" } | { state: "saving"; progress: number } | { state: "failed"; error: string };

export function AvatarUpload({
  upload,
  value,
  defaultValue = null,
  onValueChange,
  startWith,
  fallback,
  size = 112,
  outputSize = 512,
  maxMegabytes = 10,
  name,
  required,
  disabled = false,
  className,
}: AvatarUploadProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const saved = (value === undefined ? innerValue : value) || null;
  // The photo we just sent is shown from memory, so it does not blink while its address loads.
  const [sent, setSent] = useState<{ address: string; preview: string }>();
  const [photo, setPhoto] = useState<Photo>();
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [problem, setProblem] = useState("");
  const [message, setMessage] = useState("");

  const root = useFormReset<HTMLDivElement>(undefined, () => {
    if (photo) close();
    setInnerValue(defaultValue);
    setProblem("");
  });
  const stage = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const chooseButton = useRef<HTMLButtonElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController>(null);
  /** A photo that opens by itself must not take the focus from the page. */
  const chosen = useRef(false);
  const large = Math.max(size, largeCircle);
  const { position, dragging, glides, zoomBy, reset, handlers } = usePhotoPosition(stage, image, photo, large);

  const editing = Boolean(photo);
  const saving = status.state === "saving";
  const shown = sent && sent.address === saved ? sent.preview : saved;
  const drag = useFileDrop(root, { wholePage: false, disabled: disabled || saving, onFiles: ([file]) => choose(file) });

  // Frees the memory of a photo when another one takes its place.
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.url)), [photo]);
  useEffect(() => () => void (sent && URL.revokeObjectURL(sent.preview)), [sent]);
  useEffect(() => () => request.current?.abort(), []);

  // The buttons change with each step, so focus has to go along.
  const wasEditing = useRef(false);
  useEffect(() => {
    const next = editing ? chosen.current && stage.current : wasEditing.current && chooseButton.current;
    if (next) next.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    wasEditing.current = editing;
  }, [editing]);

  function choose(file: File | undefined) {
    if (!file) return;
    chosen.current = true;
    void open(file);
  }

  async function open(file: File) {
    setProblem("");
    if (file.size > maxMegabytes * 1024 * 1024) return setProblem(`That photo is too big. The limit is ${maxMegabytes} MB.`);
    try {
      const next = await openPhoto(file);
      reset();
      setStatus({ state: "moving" });
      setPhoto(next);
    } catch {
      setProblem("That file cannot be opened. Try a JPG or PNG.");
    }
  }

  const start = useEffectEvent((file: File) => !chosen.current && open(file));
  useEffect(() => {
    if (!startWith) return;
    const controller = new AbortController();
    // When it cannot be read, people still choose their own.
    fetch(startWith, { signal: controller.signal })
      .then(async (answer) => answer.ok && start(new File([await answer.blob()], "photo")))
      .catch(() => {});
    return () => controller.abort();
  }, [startWith]);

  function close() {
    request.current?.abort();
    setPhoto(undefined);
    setStatus({ state: "idle" });
  }

  async function save() {
    if (!photo) return;
    const controller = new AbortController();
    request.current = controller;
    setStatus({ state: "saving", progress: 0 });
    try {
      const file = await cropPhoto(photo, position, large, outputSize);
      const address = await upload(file, {
        signal: controller.signal,
        onProgress: (share) => {
          if (!controller.signal.aborted) setStatus((now) => (now.state === "saving" ? { ...now, progress: Math.max(now.progress, Math.min(share, 1)) } : now));
        },
      });
      if (controller.signal.aborted) return;
      setSent({ address, preview: URL.createObjectURL(file) });
      setInnerValue(address);
      onValueChange?.(address);
      setMessage("Photo saved.");
      close();
    } catch (error) {
      if (controller.signal.aborted) return;
      setStatus({ state: "failed", error: error instanceof Error && error.message ? error.message : "The photo was not saved." });
    }
  }

  function remove() {
    setInnerValue(null);
    onValueChange?.(null);
    setProblem("");
    setMessage("Photo removed.");
    // The remove button goes away with the photo.
    chooseButton.current?.focus();
  }

  const cover = photo && coverSize(photo, large);
  const transform = `translate(${position.x}px, ${position.y}px) scale(${position.zoom})`;
  const glide = "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

  return (
    <div ref={root} data-slot="avatar-upload" className={cn("@container w-full text-sm", className)}>
      {photo && cover && (
        <div
          ref={stage}
          role="application"
          aria-label="Photo position. The arrow keys move it, plus and minus zoom."
          tabIndex={0}
          className={cn(
            "relative w-full max-w-sm touch-none overflow-hidden rounded-xl bg-muted outline-ring transition-opacity duration-200 select-none focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none starting:opacity-0",
            saving ? "pointer-events-none" : dragging ? "cursor-grabbing" : "cursor-grab",
          )}
          style={{ height: large + 2 * around }}
          {...handlers}
        >
          {/* The colors of the photo fill the room beside it. */}
          <img src={photo.url} alt="" className="pointer-events-none absolute inset-0 size-full scale-125 object-cover blur-2xl" />
          {/* The rest of the photo, behind a veil. Its sides fade out, so it has no hard edge in the frame. */}
          <img
            src={photo.url}
            alt=""
            className={cn("pointer-events-none absolute max-w-none mask-x-from-[calc(100%-1.5rem)] mask-y-from-[calc(100%-1.5rem)]", glides && glide)}
            style={{ ...cover, left: `calc(50% - ${cover.width / 2}px)`, top: `calc(50% - ${cover.height / 2}px)`, transform }}
          />
          <div className={cn("pointer-events-none absolute inset-0 rounded-[inherit] bg-background/45 transition-opacity duration-200 motion-reduce:transition-none", dragging && "opacity-60")} />
          {/* What will be saved. */}
          <div className="pointer-events-none absolute overflow-hidden rounded-full" style={{ width: large, height: large, top: around, left: `calc(50% - ${large / 2}px)` }}>
            <img
              ref={image}
              src={photo.url}
              alt=""
              className={cn("absolute max-w-none", glides && glide, saving && "opacity-60")}
              style={{ ...cover, left: (large - cover.width) / 2, top: (large - cover.height) / 2, transform }}
            />
          </div>
          <div className="pointer-events-none absolute rounded-full ring-2 ring-background" style={{ width: large, height: large, top: around, left: `calc(50% - ${large / 2}px)` }}>
            <Ring size={large} status={status} active={Boolean(drag)} />
          </div>
        </div>
      )}
      <div className={cn("flex flex-col gap-4", editing ? "mt-4" : "@2xs:flex-row @2xs:items-center @2xs:gap-6")}>
        {!editing && (
          <div className="relative shrink-0" style={{ width: size, height: size }}>
            {/* The button next to it does the same, so keyboards and screen readers skip this one. */}
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              disabled={disabled}
              onClick={() => picker.current?.click()}
              className={cn(
                "group grid size-full cursor-pointer place-items-center overflow-hidden rounded-full bg-blue-soft text-3xl font-semibold text-blue-ink outline-ring transition-[scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] *:[grid-area:1/1] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
                drag && "scale-105",
              )}
            >
              {shown ? (
                <img src={shown} alt="" draggable={false} className="size-full object-cover" />
              ) : (
                <span className="grid size-full place-items-center">
                  {fallback ?? <Icon className="size-1/3" path="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0" />}
                </span>
              )}
              <span
                className={cn(
                  "grid size-full place-items-center bg-background/70 text-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-disabled:hidden motion-reduce:transition-none pointer-coarse:hidden",
                  drag && "opacity-100 pointer-coarse:grid",
                )}
              >
                <Icon className="size-6" path="M4 8a2 2 0 0 1 2-2h1.5L9 4h6l1.5 2H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM12 15.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
              </span>
            </button>
            <Ring size={size} status={status} active={Boolean(drag)} />
          </div>
        )}

        <div className="min-w-0 flex-1" style={{ minHeight: editing ? undefined : 76 }}>
          <BaseField.Control
            name={name}
            disabled={disabled}
            value={saved ?? ""}
            render={(props) => (
              <ChooseButton
                {...props}
                button={chooseButton}
                required={required}
                problem={saving ? "Wait until the photo is saved." : editing ? "Save the photo first, or cancel." : ""}
                hidden={editing}
                onFormFocus={() => (editing ? stage : chooseButton).current?.focus()}
                onChoose={() => picker.current?.click()}
                onRemove={saved ? remove : undefined}
              >
                {saved ? "Change photo" : "Upload photo"}
              </ChooseButton>
            )}
          />
          {editing ? (
            <div className="max-w-sm transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
              {status.state === "failed" ? (
                <p className="flex min-h-7 items-center text-destructive">{status.error}</p>
              ) : (
                <label className="flex h-7 items-center gap-3 text-muted-foreground">
                  <span className="sr-only">Zoom</span>
                  <Icon className="size-3.5 shrink-0" path="M4 6h16v12H4ZM4 15l4-4 4 4 3-3 5 5" />
                  <input
                    type="range"
                    min={1}
                    max={maxZoom}
                    step={0.01}
                    value={position.zoom}
                    disabled={saving}
                    aria-valuetext={`${Math.round(position.zoom * 100)}%`}
                    onChange={(event) => zoomBy(Number(event.target.value))}
                    className={cn(
                      "h-7 w-full min-w-0 cursor-pointer appearance-none bg-transparent outline-none disabled:opacity-50",
                      "[&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-foreground/20 [&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-foreground/20",
                      "[&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary",
                      "[&:focus-visible::-webkit-slider-thumb]:outline-2 [&:focus-visible::-webkit-slider-thumb]:outline-offset-2 [&:focus-visible::-webkit-slider-thumb]:outline-ring [&:focus-visible::-moz-range-thumb]:outline-2",
                    )}
                  />
                  <Icon className="size-5 shrink-0" path="M3 5h18v14H3ZM3 15l5-5 5 5 3-3 5 5" />
                </label>
              )}
              <div className="mt-4 flex gap-2">
                <Button size="sm" loading={saving} onClick={() => void save()}>
                  {status.state === "failed" ? "Try again" : "Save photo"}
                </Button>
                <Button size="sm" variant="ghost" onClick={close}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className={cn("mt-3 text-xs text-muted-foreground", problem && "text-destructive")}>
              {problem || `JPG or PNG, up to ${maxMegabytes} MB`}
            </p>
          )}
        </div>
      </div>
      <input
        ref={picker}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          choose(event.target.files?.[0]);
          // So the same photo can be chosen again after a cancel.
          event.target.value = "";
        }}
      />
      <p role="status" className="sr-only">
        {status.state === "failed" ? status.error : saving ? "Saving the photo." : editing ? "Move and zoom the photo, then save it." : problem || message}
      </p>
    </div>
  );
}

/** Fills up around the photo while it is sent. */
function Ring({ size, status, active }: { size: number; status: Status; active: boolean }) {
  const saving = status.state === "saving";
  const failed = status.state === "failed";
  return (
    <svg viewBox={`0 0 ${size + 12} ${size + 12}`} className="pointer-events-none absolute -inset-1.5 z-10 -rotate-90 fill-none" aria-hidden="true">
      {(["track", "bar"] as const).map((part) => (
        <circle
          key={part}
          cx={size / 2 + 6}
          cy={size / 2 + 6}
          r={size / 2 + 4.5}
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={part === "bar" && !failed && !active ? "1 1" : undefined}
          strokeDashoffset={part === "bar" && !failed && !active ? 1 - (saving ? Math.max(status.progress, 0.03) : status.state === "idle" ? 1 : 0) : undefined}
          className={cn(
            "transition-[stroke-dashoffset,opacity] duration-300 ease-out motion-reduce:transition-none",
            part === "track" ? "stroke-foreground/15" : failed ? "stroke-destructive" : "stroke-primary",
            !saving && !(part === "bar" && (failed || active)) && "opacity-0",
          )}
        />
      ))}
    </svg>
  );
}

interface ChooseButtonProps extends ComponentProps<"input"> {
  button: RefObject<HTMLButtonElement | null>;
  problem: string;
  /** The form moves focus here when something is wrong. */
  onFormFocus: () => void;
  onChoose: () => void;
  onRemove?: () => void;
  children?: ReactNode;
}

/** The buttons people see, and the input that gives the form the address. */
function ChooseButton({ button, problem, onFormFocus, onChoose, onRemove, children, hidden, ref, id, name, value, onChange, required, disabled, ...props }: ChooseButtonProps) {
  const formInput = useRef<HTMLInputElement>(null);
  const textId = useId();
  useLayoutEffect(() => formInput.current?.setCustomValidity(problem), [problem]);

  return (
    <div className="relative">
      <input
        ref={(element) => {
          formInput.current = element;
          if (typeof ref === "function") return ref(element);
          if (ref) ref.current = element;
        }}
        name={name}
        value={value}
        onChange={onChange}
        required={required && !problem}
        disabled={disabled}
        onFocus={onFormFocus}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 size-px opacity-0"
      />
      <div className={cn("flex flex-wrap gap-2", hidden && "hidden")}>
        <Button
          ref={button}
          id={id}
          variant="secondary"
          size="sm"
          disabled={disabled}
          aria-labelledby={cn(props["aria-labelledby"], textId)}
          aria-describedby={props["aria-describedby"]}
          className={cn(props["aria-invalid"] && "border-destructive")}
          onClick={onChoose}
        >
          <span id={textId}>{children}</span>
        </Button>
        {onRemove && (
          <Button variant="ghost" size="sm" disabled={disabled} className="text-muted-foreground" aria-label="Remove photo" onClick={onRemove}>
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
