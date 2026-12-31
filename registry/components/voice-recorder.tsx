"use client";

import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react";
import { AudioPlayer } from "@/components/presets/audio-player";
import { writeTime } from "@/components/presets/audio-player-sound";
import { Button } from "@/components/presets/button";
import { openRecorder, type RecorderSource, shorten } from "@/components/presets/voice-recorder-sound";
import { VoiceWave } from "@/components/presets/voice-wave";
import { cn } from "@/lib/utils";

export interface VoiceNote {
  /** The sound. Undefined only when your own source has none. */
  audio?: Blob;
  seconds: number;
  /** How loud it was from start to end, from 0 to 1. Save it, so audio-player can draw the note at once. */
  peaks: number[];
}

export interface VoiceRecorderProps extends Omit<ComponentProps<"div">, "children"> {
  /** Called when people send. When the promise it returns fails, the note stays and they can try again. */
  onSend: (note: VoiceNote) => unknown;
  /** What the bar says before the first press. */
  label?: string;
  /** Stops by itself after this time. */
  maxSeconds?: number;
  /** Starts a recording. Uses the microphone unless you pass your own. */
  source?: () => Promise<RecorderSource>;
}

const problems: Record<string, string> = {
  NotAllowedError: "The microphone is blocked. Allow it for this site in your browser, next to the address, and try again.",
  NotFoundError: "No microphone found. Connect one, or check that it is on, and try again.",
  NotReadableError: "Another app is using the microphone. Close that app and try again.",
  NotSupportedError: "This browser or page cannot use the microphone.",
};
const tick = 70;

/** A bar to record a voice note: pause, listen, go on, send or throw away. */
export function VoiceRecorder({ onSend, label = "Record a voice note", maxSeconds = 300, source = openRecorder, className, ...props }: VoiceRecorderProps) {
  const [state, setState] = useState<"idle" | "asking" | "recording" | "paused" | "sending">("idle");
  const [voice, setVoice] = useState<RecorderSource>();
  const [note, setNote] = useState<VoiceNote>();
  const [thrown, setThrown] = useState<VoiceNote>();
  const [seconds, setSeconds] = useState(0);
  const [silent, setSilent] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const live = useRef<RecorderSource>(undefined);
  const record = useRef({ levels: [] as number[], time: 0 });
  // Changes when people leave, so a microphone that opens too late is closed again.
  const attempt = useRef<object>(undefined);

  useEffect(
    () => () => {
      attempt.current = undefined;
      // Leaving the page must also let go of the microphone.
      live.current?.cancel();
    },
    [],
  );

  const isFull = seconds >= maxSeconds;
  const left = Math.ceil(maxSeconds - seconds);
  const taken = () => ({ seconds: Math.round(record.current.time * 10) / 10, peaks: shorten(record.current.levels) });
  /** The button that was pressed is gone, so the focus goes to the one people need next. */
  const focus = (name: string) => requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-part=${name}]`)?.focus());

  async function start() {
    const own = (attempt.current = {});
    setProblem(undefined);
    setThrown(undefined);
    setState("asking");
    try {
      const opened = await source();
      if (own !== attempt.current) return opened.cancel();
      record.current = { levels: [], time: 0 };
      live.current = opened;
      setVoice(opened);
      setSeconds(0);
      setSilent(false);
      setState("recording");
      focus("pause");
    } catch (error) {
      if (own !== attempt.current) return;
      setState("idle");
      setProblem(error instanceof DOMException && error.name in problems ? error.name : "NotSupportedError");
    }
  }

  async function pause() {
    setState("paused");
    setNote(taken());
    const audio = await live.current?.pause();
    setNote({ ...taken(), audio });
  }

  function goOn() {
    live.current?.resume();
    setState("recording");
  }

  /** Lets go of the microphone and keeps the sound. */
  async function finish() {
    const own = live.current;
    if (!own) return note!;
    live.current = undefined;
    setVoice(undefined);
    const ready = taken();
    return { ...ready, audio: await own.stop() };
  }

  async function send() {
    setFailed(false);
    if (!note) setNote(taken());
    setState("sending");
    const ready = await finish();
    setNote(ready);
    try {
      await onSend(ready);
      setNote(undefined);
      setState("idle");
      focus("start");
    } catch {
      setFailed(true);
      setState("paused");
    }
  }

  async function throwAway() {
    setFailed(false);
    setState("idle");
    focus("undo");
    setNote(undefined);
    const own = attempt.current;
    const kept = await finish();
    if (own === attempt.current) setThrown(kept);
  }

  const latestPause = useRef(pause);
  useEffect(() => {
    latestPause.current = pause;
  });
  useEffect(() => {
    if (state !== "recording" || !voice) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const { current } = record;
      // A tab in the background is only woken up now and then. The level then counts for all that time.
      const passed = Math.max(Math.round((now - last) / tick), 1);
      current.levels.push(...Array<number>(passed).fill(voice.level()));
      current.time = Math.min(current.time + (now - last) / 1000, maxSeconds);
      last = now;
      setSeconds(current.time >= maxSeconds ? maxSeconds : Math.floor(current.time));
      if (current.time >= maxSeconds) latestPause.current();
    }, tick);
    return () => clearInterval(timer);
  }, [state, voice, maxSeconds]);

  const isOpen = state === "recording" || state === "paused" || state === "sending";
  const isListening = state === "recording" && voice;
  const appear = "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-x-3 starting:opacity-0";

  let message: ReactNode;
  if (problem) message = problems[problem];
  else if (failed) message = "The note was not sent. It is still here, so you can try again.";
  else if (state === "paused" && isFull) message = `A note can be ${writeTime(maxSeconds)} long. This one is full.`;
  else if (isListening && silent) message = "Nothing to hear yet. Is the right microphone on?";

  return (
    <div ref={box} role="group" aria-label={label} data-slot="voice-recorder" data-state={state} className={cn("@container w-full text-sm", className)} {...props}>
      <div className="flex min-h-15 flex-wrap items-center gap-2 rounded-[calc(var(--radius)*1.875)] border border-transparent bg-card shadow-(--shadow-box) p-2 text-card-foreground">
        {isOpen ? (
          <>
            <Round part="throw" label="Throw away" variant="ghost" disabled={state === "sending"} onClick={throwAway} className="text-muted-foreground @max-sm:order-2" path="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
            <div className={cn("flex h-11 min-w-0 flex-1 items-center @max-sm:basis-full @max-sm:px-1", appear)}>
              {isListening ? (
                <>
                  <span aria-hidden="true" className="ms-1 me-2 size-2.5 shrink-0 animate-pulse rounded-full bg-destructive motion-reduce:animate-none" />
                  <span role="timer" className={cn("min-w-10 shrink-0 tabular-nums", left <= 10 && "font-medium text-destructive")}>
                    {left <= 10 ? `${left} s left` : writeTime(seconds)}
                  </span>
                  <VoiceWave voice={voice} onSilentChange={setSilent} className="ms-2 h-9 min-w-0 flex-1 text-foreground" />
                </>
              ) : (
                <AudioPlayer variant="note" title="your recording" src={note?.audio} seconds={note?.seconds} peaks={note?.peaks} speeds={[1]} className="w-full max-w-none bg-transparent p-0 pe-1" />
              )}
            </div>
            {isListening ? (
              <Round part="pause" label="Pause" variant="secondary" onClick={pause} className="@max-sm:order-3 @max-sm:ms-auto" path="M9 6v12M15 6v12" />
            ) : (
              voice && !isFull && <Round part="pause" label="Go on recording" variant="secondary" disabled={state === "sending"} onClick={goOn} className="text-destructive @max-sm:order-3 @max-sm:ms-auto" path={microphone} />
            )}
            {/* Not in the first second, so a double press on the microphone does not send an empty note. */}
            <Round
              part="send"
              label={failed ? "Try again" : "Send"}
              loading={state === "sending"}
              disabled={state === "recording" && seconds < 1}
              onClick={send}
              className={cn("@max-sm:order-4", !isListening && (!voice || isFull) && "@max-sm:ms-auto")}
              path="M12 19V5M6 11l6-6 6 6"
            />
          </>
        ) : (
          <>
            <p className="flex min-w-0 flex-1 items-center gap-2 ps-4 text-pretty text-muted-foreground">
              {thrown ? "The note is gone." : label}
              {thrown && (
                <Button
                  data-part="undo"
                  variant="link"
                  size="sm"
                  className="px-1 text-foreground"
                  onClick={() => {
                    setNote(thrown);
                    setThrown(undefined);
                    setState("paused");
                    focus("send");
                  }}
                >
                  Bring it back
                </Button>
              )}
            </p>
            <Round part="start" label={label} loading={state === "asking"} onClick={start} path={microphone} />
          </>
        )}
      </div>
      <p role={problem || failed ? "alert" : "status"} className={cn("px-4 pt-2 text-pretty text-muted-foreground empty:hidden", (problem || failed) && "text-destructive")}>
        {message}
      </p>
      <p role="status" className="sr-only">
        {isListening ? "Recording" : state === "paused" && !failed && note ? `Paused at ${writeTime(note.seconds)}` : ""}
      </p>
    </div>
  );
}

const microphone = "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21";

function Round({ part, label, path, className, ...props }: ComponentProps<typeof Button> & { part: string; label: string; path: string }) {
  return (
    <Button data-part={part} size="icon" aria-label={label} focusableWhenDisabled className={cn("size-11 rounded-full", className)} {...props}>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </Button>
  );
}
