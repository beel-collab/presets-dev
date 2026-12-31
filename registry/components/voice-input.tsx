"use client";

import { type ComponentProps, type RefObject, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle } from "@/components/presets/popover";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { openMicrophone, type VoiceSource } from "@/components/presets/voice-microphone";
import { VoiceWave } from "@/components/presets/voice-wave";
import { cn } from "@/lib/utils";

export interface Recording {
  /** The sound. Undefined only when your own source has none. */
  audio?: Blob;
  seconds: number;
  /** The live words, when you pass them in. */
  words?: string;
  /** Aborted when people cancel while onAccept is still busy. */
  signal: AbortSignal;
}

export interface VoiceInputProps extends Omit<ComponentProps<typeof Button>, "children" | "onClick"> {
  /** Called with the recording. Turn it into text and put that in the box. When the promise fails, people can try again. */
  onAccept: (recording: Recording) => unknown;
  /** Starts a recording. Uses the microphone unless you pass your own. */
  source?: () => Promise<VoiceSource>;
  /** Accepts by itself after this time. */
  maxSeconds?: number;
  /** What was understood so far. Your speech service gives it to you. Start with "", so there is a place for the words. */
  words?: string;
  /** The last words, as long as your service may still change them. */
  unsureWords?: string;
  /** Records as soon as it is on the page, without taking the focus. Only for a view that people opened to speak. */
  autoStart?: boolean;
}

const problems: Record<string, { title: string; text: string }> = {
  NotAllowedError: {
    title: "The microphone is blocked",
    text: "Allow it for this site in your browser, next to the address. Then try again.",
  },
  NotFoundError: { title: "No microphone found", text: "Connect one, or check that it is on. Then try again." },
  NotReadableError: { title: "The microphone is in use", text: "Another app may be using it. Close that app, then try again." },
  NotSupportedError: { title: "Recording does not work here", text: "This browser or page cannot use the microphone. You can type instead." },
};

/** A microphone button. While it records, a bar covers the box around it. The box needs the class relative. */
export function VoiceInput({ onAccept, source = openMicrophone, maxSeconds = 300, words, unsureWords, autoStart = false, className, ref, ...props }: VoiceInputProps) {
  const button = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => button.current!, []);
  const [state, setState] = useState<"idle" | "asking" | "recording">(autoStart ? "asking" : "idle");
  const [voice, setVoice] = useState<VoiceSource>();
  const [problem, setProblem] = useState<string>();
  const [pressed, setPressed] = useState(false);
  // Changes when people leave, so a microphone that opens too late is closed again.
  const attempt = useRef<object>(null);
  const live = useRef<VoiceSource>(null);
  const first = useRef(autoStart ? open : undefined);
  useEffect(() => {
    first.current?.();
    return () => {
      attempt.current = null;
      // Leaving the page must also let go of the microphone.
      live.current?.cancel();
    };
  }, []);

  function start() {
    setProblem(undefined);
    setState("asking");
    setPressed(true);
    open();
  }

  async function open() {
    const own = (attempt.current = {});
    try {
      const opened = await source();
      if (own !== attempt.current) return opened.cancel();
      live.current = opened;
      setVoice(opened);
      setState("recording");
    } catch (error) {
      if (own !== attempt.current) return;
      setState("idle");
      setProblem(error instanceof DOMException && error.name in problems ? error.name : "NotSupportedError");
    }
  }

  function close(accepted: boolean) {
    const field = button.current?.closest("form")?.querySelector("textarea");
    if (!accepted) live.current?.cancel();
    live.current = null;
    setState("idle");
    setVoice(undefined);
    // After accepting, people read and change the text. The box is only there again after the next paint.
    requestAnimationFrame(() => (accepted && field ? field : button.current)?.focus());
  }

  return (
    <>
      <Button
        ref={button}
        variant="ghost"
        size="icon"
        aria-label="Speak"
        loading={state === "asking"}
        className={cn("size-8 rounded-full text-muted-foreground hover:text-foreground pointer-coarse:size-10", className)}
        onClick={start}
        {...props}
      >
        <Icon path="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
      </Button>
      {state === "recording" && voice && (
        <VoiceBar voice={voice} from={button} takeFocus={pressed} words={words} unsureWords={unsureWords} maxSeconds={maxSeconds} onAccept={onAccept} onClose={close} />
      )}
      <Popover open={problem !== undefined} onOpenChange={(open) => !open && setProblem(undefined)}>
        <PopoverContent anchor={button} side="top" align="end" finalFocus={button}>
          {problem && (
            <>
              <PopoverTitle>{problems[problem].title}</PopoverTitle>
              <PopoverDescription>{problems[problem].text}</PopoverDescription>
              {problem !== "NotSupportedError" && (
                <Button size="sm" variant="secondary" className="mt-3" onClick={start}>
                  Try again
                </Button>
              )}
            </>
          )}
        </PopoverContent>
      </Popover>
    </>
  );
}

interface VoiceBarProps extends Pick<VoiceInputProps, "onAccept" | "words" | "unsureWords"> {
  voice: VoiceSource;
  from: RefObject<HTMLElement | null>;
  takeFocus: boolean;
  maxSeconds: number;
  onClose: (accepted: boolean) => void;
}

function VoiceBar({ voice, from, takeFocus, words, unsureWords = "", maxSeconds, onAccept, onClose }: VoiceBarProps) {
  const bar = useRef<HTMLDivElement>(null);
  const accept = useRef<HTMLButtonElement>(null);
  const [seconds, setSeconds] = useState(0);
  const [silent, setSilent] = useState(false);
  const [recording, setRecording] = useState<Omit<Recording, "signal">>();
  const [failed, setFailed] = useState(false);
  const over = useRef(false);
  const request = useRef<AbortController>(null);
  const isLive = words !== undefined;
  const allWords = isLive ? [words, unsureWords].map((part) => part.trim()).filter(Boolean).join(" ") : undefined;
  const latestWords = useRef(allWords);
  useEffect(() => {
    latestWords.current = allWords;
  });

  // The box grows with the words, as it does when people type.
  useLayoutEffect(() => {
    const element = bar.current;
    const around = element?.offsetParent as HTMLElement | null | undefined;
    if (!element || !around) return;
    const observer = new ResizeObserver(() => {
      around.style.minHeight = `${element.offsetHeight + around.offsetHeight - around.clientHeight}px`;
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      around.style.minHeight = "";
    };
  }, []);

  // The bar opens out of the microphone button.
  useLayoutEffect(() => {
    // The same corners as the box it covers.
    const around = bar.current?.offsetParent;
    if (bar.current && around) bar.current.style.borderRadius = getComputedStyle(around).borderRadius;
    if (!takeFocus) return;
    accept.current?.focus({ preventScroll: true });
    const box = bar.current?.getBoundingClientRect();
    const start = from.current?.getBoundingClientRect();
    if (!box || !start || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const center = `${start.x + start.width / 2 - box.x}px ${start.y + start.height / 2 - box.y}px`;
    const animation = bar.current!.animate(
      [{ clipPath: `circle(1rem at ${center})` }, { clipPath: `circle(${box.width + box.height}px at ${center})` }],
      { duration: 450, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
    return () => animation.cancel();
  }, [from, takeFocus]);

  const send = useCallback(
    async (ready?: typeof recording) => {
      if (over.current && !ready) return;
      over.current = true;
      setFailed(false);
      // Kept, so nobody has to say it twice when sending fails.
      const sound = ready ?? { audio: await voice.stop(), seconds, words: latestWords.current };
      setRecording(sound);
      const { signal } = (request.current = new AbortController());
      try {
        await onAccept({ ...sound, signal });
        if (!signal.aborted) onClose(true);
      } catch {
        if (!signal.aborted) setFailed(true);
      }
    },
    [voice, seconds, onAccept, onClose],
  );

  const latestSend = useRef(send);
  useEffect(() => {
    latestSend.current = send;
  });

  const stopped = recording !== undefined;
  useEffect(() => {
    if (stopped) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const now = Math.round((Date.now() - start) / 1000);
      setSeconds(now);
      if (now >= maxSeconds) latestSend.current();
    }, 1000);
    return () => clearInterval(timer);
  }, [stopped, maxSeconds]);

  function cancel() {
    request.current?.abort();
    onClose(false);
  }

  return (
    <div
      ref={bar}
      data-slot="voice-bar"
      role="group"
      aria-label="Recording"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        cancel();
      }}
      className="visible absolute inset-x-0 top-0 z-2 flex min-h-full cursor-default flex-col bg-card text-sm text-card-foreground"
    >
      {isLive && (
        // Reversed, so it stays at the newest words when they no longer fit.
        <div
          tabIndex={0}
          role="group"
          aria-label="Words so far"
          className="flex max-h-46 flex-col-reverse overflow-y-auto px-4 pt-4 pb-1 text-base leading-6 outline-ring [scrollbar-width:thin] focus-visible:rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-2 sm:text-sm"
        >
          <p dir="auto" className="wrap-break-word whitespace-pre-wrap">
            {words}
            {words && unsureWords && " "}
            <span className="text-muted-foreground">{allWords ? unsureWords : "Listening"}</span>
          </p>
        </div>
      )}
      <div className={cn("flex items-center gap-3 p-2.5", isLive ? "mt-auto" : "flex-1")}>
        <Button variant="ghost" size="icon" aria-label="Cancel" className="size-8 rounded-full text-muted-foreground pointer-coarse:size-11" onClick={cancel}>
          <Icon path="M18 6 6 18M6 6l12 12" />
        </Button>
        <div className="relative grid h-9 min-w-0 flex-1 place-items-center">
          {!stopped && <VoiceWave voice={voice} onSilentChange={setSilent} className={cn("transition-opacity duration-300 motion-reduce:transition-none", silent && "opacity-25")} />}
          <p role="status" className="absolute max-w-full truncate rounded-full bg-card px-3 empty:hidden">
            {stopped && !failed && <TextShimmer>Writing it down</TextShimmer>}
            {!stopped && silent && !allWords && "No sound yet"}
          </p>
          {failed && (
            <p role="alert" className="absolute max-w-full px-1 text-center text-pretty text-destructive">
              That did not work
            </p>
          )}
        </div>
        {!stopped && (
          <span role="timer" className="shrink-0 text-muted-foreground tabular-nums">
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </span>
        )}
        <Button
          ref={accept}
          size={failed || isLive ? "default" : "icon"}
          aria-label={failed || isLive ? undefined : "Use recording"}
          loading={stopped && !failed}
          className={cn("h-8 rounded-full pointer-coarse:h-11", !failed && !isLive && "w-9 pointer-coarse:w-11")}
          onClick={() => send(recording)}
        >
          {failed ? "Try again" : isLive ? "Use text" : <Icon path="M20 6 9 17l-5-5" />}
        </Button>
      </div>
    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4.5">
      <path d={path} />
    </svg>
  );
}
