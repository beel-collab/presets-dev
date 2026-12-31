import { useEffect, useState } from "react";

/** Counts down in seconds, and stops at zero. It looks at the clock, so it is still right after the computer was asleep. */
export function useSecondsLeft(seconds: number) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    const timer = setInterval(() => {
      const next = Math.max(Math.ceil((end - Date.now()) / 1000), 0);
      setLeft(next);
      if (next === 0) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [seconds]);

  return left;
}

/** Such as "29:05". */
export const writeTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
