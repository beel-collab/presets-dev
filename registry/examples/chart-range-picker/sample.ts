// Sample numbers for 126 days. Replace them with your own.
const weekdays = [0.42, 1.18, 1.3, 1.26, 1.2, 1.04, 0.46];

export const runs = Array.from({ length: 126 }, (_, place) => {
  const index = place + 54;
  const time = new Date(Date.UTC(2026, 5, 25 + index));
  // People run more agents every month, with a peak at a launch in the last week of November.
  const season = 2100 + index * 3.2 + 1500 * Math.exp(-(((index - 178) / 26) ** 2)) + 2600 * Math.exp(-(((index - 156) / 2.2) ** 2));
  const small = 1 + Math.sin(index * 2.3) * 0.07 + Math.sin(index * 0.83) * 0.05;
  return { time: time.toISOString().slice(0, 10), value: Math.round(season * weekdays[time.getUTCDay()] * small) };
});

export const failed = runs.map(({ time }, index) => ({ time, value: Math.round((5.4 - index * 0.016 + Math.sin(index * 1.7) * 0.8 + Math.sin(index / 9) * 0.6) * 10) / 1000 }));
