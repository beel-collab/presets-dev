"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { type Call, type CallPoint, writeDay, writeSummary } from "@/components/presets/call-summary-parts";
import { CallBar, usePlayer } from "@/components/presets/call-summary-player";
import { CallPoints } from "@/components/presets/call-summary-points";
import { CallTranscript, type TranscriptHandle } from "@/components/presets/call-summary-transcript";
import { CopyButton } from "@/components/presets/copy-button";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { SkeletonText } from "@/components/presets/skeleton";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface CallSummaryProps {
  call: Call;
  /** Two or three sentences. Leave it out while the AI writes. */
  summary?: string;
  /** Decisions, tasks and open questions. Each one points to the turn in which it was said. Leave it out while the AI writes. */
  points?: CallPoint[];
  /** The address of the recording. Without it, the player moves through the words and says that there is no sound. */
  recording?: string;
  /** The id of a point to start at, such as from a link in an email. */
  defaultPoint?: string;
  /** Saves who does a task, and whether it is done. Throw an error when it did not work. */
  onTaskChange: (task: CallPoint) => Promise<unknown>;
  /** The AI still writes the summary, also when the summary or the points are missing. The transcript already shows. */
  writing?: boolean;
  /** Pass it only when the summary could not be written. */
  onRetry?: () => void;
  locale?: string;
  className?: string;
}

const none: CallPoint[] = [];
const kinds = ["decision", "task", "question"] as const;

/** What came out of a call. Every point is one press away from the words that prove it. */
export function CallSummary({
  call,
  summary,
  points: given,
  recording,
  defaultPoint,
  onTaskChange,
  writing: isWriting,
  onRetry,
  locale = "en-US",
  className,
}: CallSummaryProps) {
  const first = given ?? none;
  const writing = isWriting || (!onRetry && (summary === undefined || !given));
  // New points take the place of the ones here. The same points in a new list do not, so a change that is being saved stays.
  const content = JSON.stringify(first);
  const [loaded, setLoaded] = useState(content);
  const [points, setPoints] = useState(first);
  if (loaded !== content) {
    setLoaded(content);
    setPoints(first);
  }
  /** For each task: what the server has, and the calls that still run. */
  const server = useRef<Record<string, { saved: CallPoint; press: number; open: number; queue: Promise<unknown> }>>({});
  const [chosen, setChosen] = useState(defaultPoint);
  const [view, setView] = useState<"summary" | "transcript">("summary");
  const [problem, setProblem] = useState<{ id: string; text: string }>();
  const [news, setNews] = useState("");
  const player = usePlayer(recording, call.seconds, call.turns.find(({ id }) => id === points.find((point) => point.id === defaultPoint)?.turn)?.from);
  const transcript = useRef<TranscriptHandle>(null);
  const summaryBox = useRef<HTMLDivElement>(null);

  const isReady = !writing && !onRetry;
  const shown = isReady ? points : [];

  function choose(point: CallPoint) {
    const turn = call.turns.find(({ id }) => id === point.turn);
    if (!turn) return;
    // Only one of the two parts fits on a phone. The other one is hidden, so it has no size.
    const isAlone = !summaryBox.current?.nextElementSibling?.getClientRects().length;
    flushSync(() => {
      setChosen(point.id);
      setView("transcript");
      setNews(`${call.people.find(({ id }) => id === turn.speaker)?.name}: ${turn.text}`);
    });
    player.go(turn.from);
    transcript.current?.show(turn.id, isAlone);
  }

  /** People moved the line, so what they look at is not the proof of a point any more. */
  function go(time: number) {
    setChosen(undefined);
    player.go(time);
  }

  async function change(next: CallPoint) {
    const before = points.find(({ id }) => id === next.id)!;
    const own = (server.current[next.id] ??= { saved: before, press: 0, open: 0, queue: Promise.resolve() });
    if (own.open === 0) own.saved = before;
    const press = ++own.press;
    own.open++;
    const put = (point: CallPoint) => setPoints((all) => all.map((one) => (one.id === point.id ? point : one)));
    put(next);
    setProblem(undefined);
    // One after the other, so the server gets them in the order people pressed.
    const answer = own.queue.then(() => onTaskChange(next));
    own.queue = answer.catch(() => {});
    try {
      await answer;
      own.saved = next;
    } catch {
      // A newer press of the same task decides for itself.
      if (own.press === press) {
        put(own.saved);
        setProblem({ id: next.id, text: "That was not saved. Try again." });
      }
    }
    own.open--;
  }

  return (
    <div className={cn("@container w-full max-w-5xl text-sm", className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h2 className="text-xl leading-7 font-semibold text-pretty wrap-anywhere">{call.title}</h2>
          <p className="mt-0.5 text-muted-foreground">
            {writeDay(call.at, locale, { weekday: "long", month: "long", day: "numeric" })}, {call.people.length} {call.people.length === 1 ? "person" : "people"}
          </p>
        </div>
        {isReady && (
          <CopyButton value={writeSummary(call, summary ?? "", points, locale)} variant="secondary" className="pointer-coarse:h-11">
            Copy summary
          </CopyButton>
        )}
      </div>

      <CallBar call={call} points={shown} chosen={chosen} player={{ ...player, go }} locale={locale} className={cn("mt-4 @3xl:mt-5", view === "transcript" && "@max-3xl:sticky @max-3xl:top-2 @max-3xl:z-20")} />
      <p role="status" className="sr-only">
        {news}
      </p>

      <SegmentedControl
        aria-label="Show"
        value={view}
        onValueChange={setView}
        options={[
          { value: "summary", label: "Summary" },
          { value: "transcript", label: "Transcript" },
        ]}
        className="mt-3 h-11 w-full @3xl:hidden"
      />
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-8 @3xl:mt-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div ref={summaryBox} className={cn("flex min-w-0 flex-col gap-6", view !== "summary" && "@max-3xl:hidden")}>
          {onRetry ? (
            <div role="alert" className="rounded-xl bg-muted p-4">
              <p className="font-semibold">The summary could not be written</p>
              <p className="mt-0.5 text-pretty text-muted-foreground">Everything that was said is still in the transcript.</p>
              <Button variant="secondary" className="mt-4" onClick={onRetry}>
                Try again
              </Button>
            </div>
          ) : writing ? (
            <div>
              <p role="status" className="mb-3">
                <TextShimmer>Writing the summary</TextShimmer>
              </p>
              <SkeletonText lines={3} className="leading-7" aria-hidden="true" />
              <SkeletonText lines={4} className="mt-8 leading-9" aria-hidden="true" />
            </div>
          ) : (
            <>
              <p className="text-base leading-7 text-pretty">{summary}</p>
              {kinds.map((kind) => (
                <CallPoints key={kind} kind={kind} points={points} call={call} chosen={chosen} problem={problem} onChoose={choose} onChange={change} locale={locale} />
              ))}
              {points.length === 0 && <p className="text-muted-foreground">Nothing was decided, and nobody took a task.</p>}
            </>
          )}
        </div>
        <CallTranscript
          call={call}
          points={shown}
          chosen={shown.find(({ id }) => id === chosen)}
          time={player.time}
          playing={player.playing}
          onGo={go}
          handle={transcript}
          className={cn("h-[36rem] @max-3xl:h-[60dvh] @max-3xl:min-h-80", view !== "transcript" && "@max-3xl:hidden")}
        />
      </div>
    </div>
  );
}
