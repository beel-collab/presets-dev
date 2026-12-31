import type { ComponentDocs } from "./types";

export const candlestickChart: ComponentDocs = {
  name: "candlestick-chart",
  whenToUse: ["Prices that move all the time, such as shares, currencies or server hours, for people who want to see how far they went each day.", "Looking closer at a few weeks out of several years."],
  whenNotToUse: ["One number for each day. Use the line chart.", "People who only want to know if it went up or down. Use a sparkline or the line chart."],
  examples: [
    { title: "Share price", description: "Drag the strip, pinch, or press + and - to look closer. When many candles are in view, each one stands for a week.", file: "examples/candlestick-chart/basic.tsx" },
    { title: "One day", description: "With times instead of days.", file: "examples/candlestick-chart/day.tsx" },
    { title: "Without amounts", description: "In German, with prices in euros.", file: "examples/candlestick-chart/weeks.tsx" },
  ],
  parts: [
    {
      name: "CandlestickChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ time, open, high, low, close, volume? }[]", description: "The candles, oldest first. time is a day such as \"2026-12-21\" or a moment such as \"2026-12-21T15:40\". Without volume, the bars below are not there." },
        { name: "show", type: "number", description: "How many of the newest candles are in view. Without it, all are. When the number changes, the chart moves there." },
        { name: "zoom", type: "boolean", default: "false", description: "Lets people look closer or further back, and adds a strip below the chart." },
        { name: "average", type: "{ count: number; name: string }", description: "A line with the average close of the last so many candles, such as { count: 20, name: \"Average of 20 days\" }." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the prices, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for prices, days and times." },
        { name: "names", type: "{ open?, high?, low?, close?, volume?, time?, week?, reset?, empty? }", description: "Your own words, such as for another language. week is a function that gets the first day." },
        { name: "className", type: "string", description: "Set the height here, such as h-116. It starts at h-96." },
      ],
    },
    { name: "Candles", description: "Only the candles, to draw inside your own svg. In candlestick-chart-marks.tsx, with VolumeBars for the amounts." },
    { name: "groupCandles", description: "Makes one candle of each hour, day, week or month. In candlestick-chart-math.ts, without React." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart and shows the newest candle, then to the two ends of the strip." },
    { keys: "Left / Right arrow", action: "Moves to the candle before or after. At the edge, the chart comes along." },
    { keys: "+ / -", action: "Looks closer, or shows more." },
    { keys: "Home / End", action: "Moves to the first or last candle in view." },
    { keys: "Esc", action: "Hides the number box." },
  ],
  accessibility: [
    "A candle that went up is light inside, and one that went down is full, so color is never the only sign.",
    "Screen readers hear the time and all prices of each candle. The candles in view are also in a hidden table.",
    "Everything a pinch or a drag does also works with the keys and with the two ends of the strip.",
  ],
  aiNotes: [
    "Do not install a chart package for this. It has no dependencies.",
    "Write time without a time zone. It is shown as it is, so use the time at the market.",
    "Leave out days without trading, such as weekends. Never fill them with made-up candles.",
    "show counts candles, not days. With one candle for each trading day, a year is about 261.",
    "Pass all candles you have and let show and zoom choose the part in view. Do not cut the data yourself, or the average has a gap at its start.",
    "high has to be the highest and low the lowest of the four prices. The chart does not correct them.",
  ],
  related: ["line-chart", "area-chart", "sparkline", "trading"],
};
