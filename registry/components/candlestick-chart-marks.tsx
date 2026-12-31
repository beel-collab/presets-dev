import { cn } from "@/lib/utils";

export interface CandleMark {
  /** Where its place starts and ends, in pixels. */
  left: number;
  right: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

/** The middle and half the width of a candle on whole pixels, so its lines are sharp. */
function place({ left, right }: CandleMark) {
  const space = right - left;
  // At least one pixel stays free between two candles.
  const half = Math.max(Math.min(Math.floor(space * 0.36), Math.floor((space - 2) / 2), 9), 0);
  return { middle: Math.floor((left + right) / 2) + 0.5, half };
}

const isUp = ({ open, close }: CandleMark) => close >= open;

interface MarksProps {
  candles: CandleMark[];
  /** Where a price or an amount stands, in pixels from the top. */
  y: (value: number) => number;
}

/** Draws candles inside an svg. A candle that went up is light inside and one that went down is full, so the color is never the only sign. */
export function Candles({ candles, y }: MarksProps) {
  const sharp = (value: number) => Math.floor(y(value)) + 0.5;
  const draw = (list: CandleMark[]) =>
    list
      .map((candle) => {
        const { middle, half } = place(candle);
        const [top, bottom] = [sharp(Math.max(candle.open, candle.close)), sharp(Math.min(candle.open, candle.close))];
        return `M${middle} ${sharp(candle.high)}V${top}M${middle} ${bottom}V${Math.max(sharp(candle.low), bottom + 0.01)}M${middle - half} ${top}H${middle + half}V${bottom}H${middle - half}Z`;
      })
      .join("");
  return (
    <>
      <path d={draw(candles.filter(isUp))} className="fill-[color-mix(in_oklab,var(--success)_25%,var(--card))] stroke-success" />
      <path d={draw(candles.filter((candle) => !isUp(candle)))} className="fill-destructive stroke-destructive" />
    </>
  );
}

/** Finds the corner beside `middle` where a box covers the fewest candles, and returns how to move it there. */
export function placeTip({ candles, y }: MarksProps, middle: number, box: { width: number; height: number }, area: { width: number; height: number }) {
  const covered = (left: number, top: number) =>
    candles.filter((candle) => candle.right > left && candle.left < left + box.width && y(candle.low) > top && y(candle.high) < top + box.height).length;
  const isRight = middle < area.width / 2;
  const spots = [isRight, !isRight].flatMap((right) => {
    const left = right ? middle + 16 : middle - 16 - box.width;
    const isOutside = left < 0 || left + box.width > area.width;
    return [0, Math.max(area.height - box.height, 0)].map((top) => ({ right, top, cost: covered(left, top) + (isOutside ? 1000 : 0) }));
  });
  const { right, top } = spots.reduce((best, spot) => (spot.cost < best.cost ? spot : best));
  return `translate(calc(${(middle / area.width) * 100}cqw ${right ? "+ 16px" : "- 100% - 16px"}), ${top.toFixed(0)}px)`;
}

/** Draws how much was traded as bars that stand on the line `bottom`. */
export function VolumeBars({ candles, y, bottom, className }: MarksProps & { bottom: number; className?: string }) {
  const draw = (list: CandleMark[]) =>
    list
      .filter(({ volume = 0 }) => volume > 0)
      .map((candle) => {
        const { middle, half } = place(candle);
        return `M${middle - half - 0.5} ${bottom}V${Math.min(Math.round(y(candle.volume ?? 0)), bottom - 1)}H${middle + half + 0.5}V${bottom}Z`;
      })
      .join("");
  return (
    <g className={cn(className)}>
      <path d={draw(candles.filter(isUp))} className="fill-success/30" />
      <path d={draw(candles.filter((candle) => !isUp(candle)))} className="fill-destructive/45" />
    </g>
  );
}
