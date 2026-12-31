"use client";

import { type ComponentProps, type PointerEvent, type ReactNode, useId, useState } from "react";
import { bandPath, type ChordLink, layoutChords } from "@/components/presets/chord-chart-layout";
import { ChartTable, ChartTip, seriesLine, Swatch, useTween } from "@/components/presets/chart-parts";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { nameLine, piece } from "@/components/presets/sunburst-chart-shape";
import { cn } from "@/lib/utils";

export type { ChordLink };

const words = { group: "Group", out: "Sent", in: "Received", from: "From", to: "To", amount: "Amount", with: (name: string) => `With ${name}` };

export interface ChordChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Events between your tools". Screen readers say it. */
  label: string;
  /** How much goes from one group to another. The groups come from the names. */
  links: ChordLink[];
  /** The order of the groups around the circle. Put groups that share a lot beside each other. */
  order?: string[];
  /** More about a group, by its name. Groups of one kind share a color, and the kinds stand below. The icon can be a logo. */
  details?: Record<string, { kind?: string; icon?: ReactNode }>;
  /** The group that is in focus at the start. */
  defaultFocus?: string;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Your own words, such as "Asked" and "Was asked". */
  names?: Partial<typeof words>;
}

const calm = "transition-opacity duration-150 motion-reduce:transition-none";

export function ChordChart({ label, links, order, details, defaultFocus, format, locale = "en-US", names, className, ...props }: ChordChartProps) {
  const text = { ...words, ...names };
  const id = useId();
  const [picked, setPicked] = useState(defaultFocus);
  const [pointed, setPointed] = useState<{ group?: string; band?: string }>({});
  const { width: size, ref: measure } = useSize({ width: 368, height: 368 });
  const { groups, bands, flow } = layoutChords(links, order);

  const kinds = [...new Set(groups.flatMap(({ name }) => details?.[name]?.kind ?? []))];
  /** The color of a group. Without kinds, each one has its own. */
  const colorOf = (index: number) => {
    const kind = details?.[groups[index].name]?.kind;
    return kind === undefined ? kinds.length + index : kinds.indexOf(kind);
  };

  const target: Record<string, number> = {};
  for (const { name, start, end } of groups) Object.assign(target, { [`${name} start`]: start, [`${name} end`]: end });
  for (const { key, a, atA, atB } of bands) {
    // Named by the group and not by a and b, which change places when the other one sends more.
    const [first, second] = JSON.parse(key)[0] === groups[a].name ? [atA, atB] : [atB, atA];
    Object.assign(target, { [`${key} 0`]: first.start, [`${key} 1`]: first.end, [`${key} 2`]: second.start, [`${key} 3`]: second.end });
  }
  const now = useTween(target, 400);

  if (bands.length === 0) {
    return (
      <figure data-slot="chord-chart" className={cn("grid h-80 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  const write = new Intl.NumberFormat(locale, format).format;
  const band = bands.find(({ key }) => key === pointed.band);
  const find = (name?: string) => groups.findIndex((group) => group.name === name);
  const focus = pointed.group ? find(pointed.group) : find(picked);
  const isOn = ({ key, a, b }: (typeof bands)[number]) => (band ? key === band.key : focus < 0 || a === focus || b === focus);
  /** Whether a group has something to do with what is in focus. */
  const isNear = (index: number) => (band ? band.a === index || band.b === index : focus < 0 || index === focus || flow[focus][index] + flow[index][focus] > 0);

  const radius = size / 2 - 24;
  const thick = 10;
  const pick = (name: string) => setPicked(picked === name ? undefined : name);

  function point(event: PointerEvent<SVGElement>) {
    if (event.pointerType !== "mouse") return;
    const { group, band: key } = (event.target as Element).closest<SVGElement>("[data-group],[data-band]")?.dataset ?? {};
    setPointed({ group, band: key });
  }

  const middle = band && [(band.atA.start + band.atA.end) / 2, (band.atB.start + band.atB.end) / 2].map((turn) => [Math.sin(turn * 2 * Math.PI), -Math.cos(turn * 2 * Math.PI)]);
  // Halfway along the band. It bends toward the middle of the circle, so that is half as far out as the ends.
  const [tipX, tipY] = middle ? [0, 1].map((axis) => 50 + ((middle[0][axis] + middle[1][axis]) / 4) * (radius / size) * 100) : [50, 50];

  return (
    <figure
      data-slot="chord-chart"
      className={cn("@container w-full text-sm", className)}
      onKeyDown={(event) => event.key === "Escape" && setPicked(undefined)}
      {...props}
    >
      <div className="flex flex-col items-center gap-6 @xl:flex-row @xl:gap-6 @3xl:gap-10">
        <div ref={measure} className="relative aspect-square w-full max-w-92 shrink-0 @xl:max-w-72 @2xl:max-w-80 @3xl:max-w-88 [container-type:size]">
          <svg viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} onPointerOver={point} onPointerLeave={() => setPointed({})} className="absolute inset-0 size-full" aria-hidden="true">
            {/* Bands in focus are drawn last, so the others do not cross them. */}
            {[...bands]
              .sort((one, other) => Number(isOn(one)) - Number(isOn(other)))
              .map((item) => {
                const [first, second] = [
                  { start: now[`${item.key} 0`], end: now[`${item.key} 1`] },
                  { start: now[`${item.key} 2`], end: now[`${item.key} 3`] },
                ];
                return (
                  <path
                    key={item.key}
                    data-band={item.key}
                    d={bandPath(first, second, radius - thick - 3)}
                    onClick={() => setPointed(pointed.band === item.key ? {} : { band: item.key })}
                    className={cn(seriesLine(colorOf(item.a)).fill, "stroke-card transition-[fill-opacity] duration-150 motion-reduce:transition-none", isOn(item) ? (band || focus >= 0 ? "[fill-opacity:0.42]" : "[fill-opacity:0.2]") : "[fill-opacity:0.05]")}
                  />
                );
              })}
            {groups.map(({ name }, index) => {
              const [start, end] = [now[`${name} start`], now[`${name} end`]];
              const fits = (end - start) * 2 * Math.PI * radius > textWidth(name) * 1.05;
              return (
                <g key={name} data-group={name} onClick={() => pick(name)} className={cn("cursor-pointer", calm, !isNear(index) && "opacity-30")}>
                  {/* Wider than it looks, so it is easy to hit. */}
                  <path d={piece(start, end, radius - thick, radius + 22)} className="fill-transparent" />
                  <path d={piece(start, end, radius - thick, radius)} className={seriesLine(colorOf(index)).fill} />
                  {fits && (
                    <>
                      <path id={`${id} ${index}`} d={nameLine(start, end, radius + 12)} fill="none" />
                      <text className={cn("fill-foreground text-xs", focus === index && !band ? "font-semibold" : "font-medium")} textAnchor="middle">
                        <textPath href={`#${id} ${index}`} startOffset="50%">
                          {name}
                        </textPath>
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
          {band && (
            <ChartTip
              title={`${groups[band.a].name}, ${groups[band.b].name}`}
              rows={[
                { value: write(band.there), name: `${text.to} ${groups[band.b].name}`, mark: <Swatch index={colorOf(band.a)} /> },
                { value: write(band.back), name: `${text.to} ${groups[band.a].name}`, mark: <Swatch index={colorOf(band.b)} /> },
              ]}
              transform={`translate(calc(${tipX}cqw - 50%), ${tipY > 45 ? `calc(${tipY}cqh - 100% - 12px)` : `calc(${tipY}cqh + 12px)`})`}
            />
          )}
        </div>

        <table className="w-full min-w-0 table-fixed @xl:flex-1">
          <caption className="sr-only">{focus < 0 ? label : `${label}: ${text.with(groups[focus].name)}`}</caption>
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="truncate pb-2 ps-2 text-start font-normal">
                {focus < 0 ? text.group : text.with(groups[focus].name)}
              </th>
              {[text.out, text.in].map((name) => (
                <th key={name} scope="col" className="w-18 pe-2 pb-2 text-end font-normal">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((group, index) => {
              const isTotal = focus < 0 || focus === index;
              const [out, into] = isTotal ? [group.out, group.in] : [flow[focus][index], flow[index][focus]];
              return (
                <tr key={group.name} onPointerEnter={(event) => event.pointerType === "mouse" && setPointed({ group: group.name })} onPointerLeave={() => setPointed({})} className={cn("group/row", calm, focus === index && "font-semibold", !isNear(index) && "opacity-40")}>
                  <th scope="row" className={cn("p-0 text-start [font-weight:inherit]", "rounded-s-md transition-colors group-hover/row:bg-accent", picked === group.name && "bg-accent")}>
                    <button
                      type="button"
                      aria-pressed={picked === group.name}
                      onClick={() => pick(group.name)}
                      className="flex h-8 pointer-coarse:h-9 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-md px-2 text-start outline-ring focus-visible:outline-2"
                    >
                      <Swatch index={colorOf(index)} />
                      {details?.[group.name]?.icon && (
                        <span aria-hidden="true" className="shrink-0 [&_svg]:size-4">
                          {details[group.name].icon}
                        </span>
                      )}
                      <span className="truncate">{group.name}</span>
                    </button>
                  </th>
                  {[out, into].map((value, at) => (
                    <td key={at} className={cn("pe-2 text-end tabular-nums transition-colors last:rounded-e-md group-hover/row:bg-accent", picked === group.name && "bg-accent")}>
                      {value ? write(value) : <span className="text-muted-foreground">{write(0)}</span>}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {kinds.length > 1 && (
        <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
          {kinds.map((kind, index) => (
            <li key={kind} className="flex items-center gap-2">
              <Swatch index={index} />
              {kind}
            </li>
          ))}
        </ul>
      )}
      <ChartTable
        caption={label}
        head={[text.from, text.to, text.amount]}
        rows={bands.flatMap(({ a, b, there, back }) => [
          [groups[a].name, groups[b].name, write(there)],
          ...(back ? [[groups[b].name, groups[a].name, write(back)]] : []),
        ])}
      />
    </figure>
  );
}
