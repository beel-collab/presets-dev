import { useEffect, useState } from "react";
import type { LiveChartPoint } from "@/components/presets/live-chart";

/** Milliseconds to answer at one second. Mostly calm, and every 50 seconds something is slow for a moment. */
function measure(second: number) {
  const calm = 128 + Math.sin(second / 7) * 14 + Math.sin(second * 1.9) * 9 + Math.sin(second * 0.61) * 7;
  const slow = Math.max(0, 1 - Math.abs((second % 50) - 26) / 4);
  return Math.round(calm + slow * 290);
}

const first = Array.from({ length: 66 }, (_, second) => ({ time: second * 1000, value: measure(second) }));

/** Stands in for your server. It sends one value each second, and nothing while the connection is lost. */
export function useServer(connected: boolean) {
  // Four seconds are missing, as after a short loss of the connection.
  const [points, setPoints] = useState<LiveChartPoint[]>(() => first.filter((_, second) => second < 44 || second > 50));
  const [started] = useState(() => ({ at: 0 }));

  useEffect(() => {
    started.at ||= Date.now() - first[first.length - 1].time;
    if (!connected) return;
    const timer = setInterval(() => {
      const time = Date.now() - started.at;
      setPoints((now) => [...now.filter((point) => point.time > time - 70_000), { time, value: measure(Math.round(time / 1000)) }]);
    }, 1000);
    return () => clearInterval(timer);
  }, [connected, started]);

  return points;
}
