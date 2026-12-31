import { ScrollArea } from "@/components/presets/scroll-area";

const lines = Array.from({ length: 24 }, (_, index) => {
  const time = `09:41:${String(index * 2 + 4).padStart(2, "0")}`;
  return index % 5 === 3
    ? { time, level: "warn", text: "Slow answer from payments.presets.test after 1,840 ms, trying again with a new connection" }
    : { time, level: "info", text: `GET /orders?page=${index + 1}&status=open  200  ${38 + ((index * 17) % 60)} ms` };
});

export default function ScrollAreaBoth() {
  return (
    <ScrollArea orientation="both" label="Server log" className="h-56 w-full max-w-lg rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <pre className="p-4 font-mono text-xs leading-6">
        {lines.map(({ time, level, text }) => (
          <div key={time}>
            <span className="text-muted-foreground">{time}</span>
            {"  "}
            <span className={level === "warn" ? "text-orange-ink" : "text-blue-ink"}>{level}</span>
            {"  "}
            {text}
          </div>
        ))}
      </pre>
    </ScrollArea>
  );
}
