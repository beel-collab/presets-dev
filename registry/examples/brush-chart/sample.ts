// Sample numbers for two years, one for each day. Replace them with your own.
const weekdays = [0.62, 1, 1.05, 1.06, 1.03, 0.95, 0.66];

/** A jump on one day that fades but leaves some people behind. */
const launch = (day: number, on: number, peak: number, stay: number) => (day < on ? 0 : stay + (peak - stay) * Math.exp(-(day - on) / 9));

export const people = Array.from({ length: 730 }, (_, day) => {
  const time = new Date(Date.UTC(2024, 11, 22 + day));
  const usual = 5200 + day * 6.4 + Math.sin(day / 38) * 420 + launch(day, 262, 5600, 1900) + launch(day, 588, 9200, 4100);
  const small = 1 + Math.sin(day * 2.7) * 0.025 + Math.sin(day * 0.71) * 0.03;
  // Few people work between Christmas and the new year.
  const month = time.getUTCMonth() * 100 + time.getUTCDate();
  const holiday = month > 1123 || month < 3 ? 0.7 : 1;
  return { time: time.toISOString().slice(0, 10), value: Math.round(usual * weekdays[time.getUTCDay()] * small * holiday) };
});
