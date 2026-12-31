"use client";

import { type ReactNode, useId, useState } from "react";
import { Button } from "@/components/presets/button";
import { NumberField } from "@/components/presets/number-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Switch } from "@/components/presets/switch";
import { cn } from "@/lib/utils";

export interface AlertMetric {
  id: string;
  /** As it reads in the middle of a sentence, such as "failed requests". */
  name: string;
  /** Goes after the number, such as "%" or " ms". */
  unit?: string;
  /** The last measured values, the oldest first, all the same time apart. They show when a rule would have told people. */
  history: number[];
  /** How much one step on the limit changes. */
  step?: number;
}

export interface AlertChannel {
  id: string;
  /** Such as "Slack" or "Email". */
  name: string;
  icon?: ReactNode;
}

export interface AlertRule {
  id: string;
  metric: string;
  /** Tells people when the value is above or below the limit. */
  side: "above" | "below";
  limit: number;
  /** How long it has to stay there, counted in values of the history. */
  lasts: number;
  channel: string;
  isOn: boolean;
}

export interface AlertRulesProps {
  title?: string;
  metrics: AlertMetric[];
  channels: AlertChannel[];
  /** How long a value can have to stay over the limit, such as { value: 1, label: "at once" }. */
  durations: { value: number; label: string }[];
  /** The time the history covers, such as "the last 24 hours". */
  period: string;
  defaultRules?: AlertRule[];
  /** Saves all rules. Throw an error when it did not work. */
  onSave: (rules: AlertRule[]) => Promise<unknown>;
  locale?: string;
  className?: string;
}

/** The stretches in which a rule would have told people: where each starts and ends. */
export function findAlerts({ side, limit, lasts }: Pick<AlertRule, "side" | "limit" | "lasts">, history: number[]) {
  const alerts: { from: number; to: number }[] = [];
  let start = -1;
  for (let at = 0; at <= history.length; at++) {
    const isOver = at < history.length && (side === "above" ? history[at] > limit : history[at] < limit);
    if (isOver && start < 0) start = at;
    if (!isOver && start >= 0) {
      if (at - start >= lasts) alerts.push({ from: start, to: at - 1 });
      start = -1;
    }
  }
  return alerts;
}

/** Rules that read like a sentence: tell me about this above that. Each one shows what it would have done lately. */
export function AlertRules({ title = "Alerts", metrics, channels, durations, period, defaultRules = [], onSave, locale = "en-US", className }: AlertRulesProps) {
  const [rules, setRules] = useState(defaultRules);
  const [saved, setSaved] = useState(defaultRules);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; isProblem?: boolean }>();
  const isChanged = JSON.stringify(rules) !== JSON.stringify(saved);

  function change(next: AlertRule[]) {
    setRules(next);
    setNote(undefined);
  }

  function add() {
    const [metric] = metrics;
    const sorted = [...metric.history].sort((a, b) => a - b);
    // Starts at a limit that only the highest values pass, so a new rule does not tell people all the time.
    const limit = Number((sorted[Math.floor(sorted.length * 0.95)] ?? 0).toPrecision(2));
    change([...rules, { id: `new-${Date.now()}`, metric: metric.id, side: "above", limit, lasts: durations[0].value, channel: channels[0].id, isOn: true }]);
  }

  async function save() {
    setBusy(true);
    setNote(undefined);
    try {
      await onSave(rules);
      setSaved(rules);
      setNote({ text: "Saved" });
    } catch {
      setNote({ text: "Your alerts were not saved. Try again.", isProblem: true });
    }
    setBusy(false);
  }

  return (
    <section data-slot="alert-rules" aria-label={title} className={cn("@container w-full rounded-xl bg-card text-sm text-card-foreground shadow-(--shadow-box)", className)}>
      <header className="flex items-center justify-between gap-4 border-b px-4 py-3">
        <h2 className="font-semibold">{title}</h2>
        <Button size="sm" variant="secondary" onClick={add}>
          Add an alert
        </Button>
      </header>
      {rules.length === 0 ? (
        <p className="px-4 py-10 text-center text-pretty text-muted-foreground">No alerts yet. Add one, and we tell you when a number goes where it should not.</p>
      ) : (
        <ul className="divide-y">
          {rules.map((rule, index) => (
            <Rule
              key={rule.id}
              rule={rule}
              place={index + 1}
              {...{ metrics, channels, durations, period, locale }}
              onChange={(to) => change(rules.map((one) => (one === rule ? { ...one, ...to } : one)))}
              onRemove={() => change(rules.filter((one) => one !== rule))}
            />
          ))}
        </ul>
      )}
      <footer className="flex min-h-14 flex-wrap items-center justify-end gap-x-4 gap-y-2 border-t px-4 py-3">
        <p role="status" className={cn("min-w-0 flex-1 text-pretty", note?.isProblem ? "text-destructive" : "text-muted-foreground")}>
          {note?.text ?? (isChanged ? "Not saved yet" : "")}
        </p>
        <Button size="sm" loading={busy} disabled={!isChanged} focusableWhenDisabled onClick={save}>
          Save
        </Button>
      </footer>
    </section>
  );
}

interface RuleProps extends Pick<AlertRulesProps, "metrics" | "channels" | "durations" | "period" | "locale"> {
  rule: AlertRule;
  place: number;
  onChange: (to: Partial<AlertRule>) => void;
  onRemove: () => void;
}

function Rule({ rule, place, metrics, channels, durations, period, locale, onChange, onRemove }: RuleProps) {
  const metric = metrics.find(({ id }) => id === rule.metric) ?? metrics[0];
  const alerts = findAlerts(rule, metric.history);
  const channel = channels.find(({ id }) => id === rule.channel);
  const write = (value: number) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)}${metric.unit ?? ""}`;
  const times = alerts.length === 0 ? `Quiet for ${period}` : `${alerts.length === 1 ? "Once" : `${alerts.length} times`} in ${period}`;

  return (
    <li className="grid gap-x-5 gap-y-4 px-4 py-4 transition-opacity duration-300 motion-reduce:transition-none @3xl:grid-cols-[1fr_13rem] starting:opacity-0">
      <div role="group" aria-label={`Alert ${place}`} className="flex min-w-0 items-start gap-3">
        <Switch aria-label={`Alert ${place} is on`} checked={rule.isOn} onCheckedChange={(isOn) => onChange({ isOn })} className="mt-2" />
        {/* One sentence. The parts people can change are boxes in it. */}
        <div className={cn("flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-2 transition-opacity duration-200 motion-reduce:transition-none", !rule.isOn && "opacity-55")}>
          <span>Tell me about</span>
          <Pick label="What to watch" value={rule.metric} items={metrics.map(({ id, name }) => ({ value: id, label: name }))} onChange={(id) => onChange({ metric: id })} />
          <Pick
            label="Above or below"
            value={rule.side}
            items={[
              { value: "above", label: "above" },
              { value: "below", label: "below" },
            ]}
            onChange={(side) => onChange({ side: side as AlertRule["side"] })}
          />
          <span className="flex items-center gap-1.5">
            <NumberField aria-label={`Limit${metric.unit ? ` in ${metric.unit.trim()}` : ""}`} value={rule.limit} onValueChange={(limit) => limit !== null && onChange({ limit })} step={metric.step ?? 1} min={0} locale={locale} className="w-32" />
            {metric.unit?.trim()}
          </span>
          <Pick label="For how long" value={String(rule.lasts)} items={durations.map(({ value, label }) => ({ value: String(value), label }))} onChange={(lasts) => onChange({ lasts: Number(lasts) })} />
          <span className="flex min-w-0 items-center gap-2">
            in
            <Pick label="Where to tell you" value={rule.channel} items={channels.map(({ id, name, icon }) => ({ value: id, label: name, icon }))} icon={channel?.icon} onChange={(id) => onChange({ channel: id })} />
          </span>
        </div>
      </div>

      <div className="flex min-w-0 items-end gap-2">
        <div className={cn("min-w-0 flex-1 transition-opacity duration-200 motion-reduce:transition-none", !rule.isOn && "opacity-40")}>
          <History history={metric.history} limit={rule.limit} alerts={alerts} label={`${metric.name}: ${times}. The limit is ${write(rule.limit)}.`} />
          <p className={cn("mt-1.5 text-xs", alerts.length > 0 ? "font-medium text-foreground" : "text-muted-foreground")}>{times}</p>
        </div>
        <button
          type="button"
          aria-label={`Remove alert ${place}`}
          onClick={onRemove}
          className="-me-1.5 -mb-1.5 grid size-8 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12h8.4L17 7" />
          </svg>
        </button>
      </div>
    </li>
  );
}

interface PickProps {
  label: string;
  value: string;
  items: { value: string; label: string; icon?: ReactNode }[];
  icon?: ReactNode;
  onChange: (value: string) => void;
}

function Pick({ label, value, items, icon, onChange }: PickProps) {
  return (
    <Select items={items} value={value} onValueChange={(next) => next !== null && onChange(next)}>
      <SelectTrigger aria-label={label} className="w-auto max-w-full font-medium">
        <span className="flex min-w-0 items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0">
          {icon}
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value} icon={item.icon}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** The line of the last values. The limit is dashed, and the stretches that would have told people are red. */
function History({ history, limit, alerts, label }: { history: number[]; limit: number; alerts: { from: number; to: number }[]; label: string }) {
  const id = useId();
  const highest = Math.max(...history, limit) * 1.1 || 1;
  const x = (at: number) => (at / Math.max(history.length - 1, 1)) * 100;
  const y = (value: number) => 40 - (value / highest) * 40;
  const line = history.map((value, at) => `${x(at).toFixed(2)},${y(value).toFixed(2)}`).join(" ");
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={label} className="h-12 w-full overflow-visible" fill="none">
      <clipPath id={id}>
        {alerts.map(({ from, to }) => (
          <rect key={from} x={x(from) - 0.6} y={-4} width={x(to) - x(from) + 1.2} height={48} />
        ))}
      </clipPath>
      {alerts.map(({ from, to }) => (
        <rect key={from} x={x(from) - 0.6} y={0} width={x(to) - x(from) + 1.2} height={40} className="fill-destructive/10" />
      ))}
      <polyline points={line} className="stroke-chart-1" strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <polyline points={line} clipPath={`url(#${id})`} className="stroke-destructive" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <line x1="0" x2="100" y1={y(limit)} y2={y(limit)} className="stroke-foreground/60" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
