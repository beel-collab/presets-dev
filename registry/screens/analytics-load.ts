"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { Query, Report } from "@/components/presets/analytics-report";

/** Asks for a report when the query changes. The last report stays until the new one is there, and late answers to old questions are ignored. */
export function useReport(query: Query, load: (query: Query) => Promise<Report>, first?: Report) {
  const key = JSON.stringify(query);
  const [answer, setAnswer] = useState<{ key: string; report?: Report; failed: boolean }>({ key: first ? key : "", report: first, failed: false });
  const [attempt, setAttempt] = useState(0);
  const isDone = answer.key === key && !answer.failed;

  // A new function on every render does not ask again. It may also throw before it returns a promise.
  const ask = useEffectEvent(async () => load(JSON.parse(key)));

  useEffect(() => {
    if (isDone) return;
    let isOld = false;
    ask().then(
      (report) => !isOld && setAnswer({ key, report, failed: false }),
      () => !isOld && setAnswer((last) => ({ key, report: last.report, failed: true })),
    );
    return () => {
      isOld = true;
    };
  }, [key, isDone, attempt]);

  return {
    report: answer.report,
    /** The numbers on the screen are for an older question. */
    isStale: answer.key !== key,
    failed: answer.failed && answer.key === key,
    retry() {
      setAnswer((last) => ({ ...last, key: "", failed: false }));
      setAttempt(attempt + 1);
    },
  };
}
