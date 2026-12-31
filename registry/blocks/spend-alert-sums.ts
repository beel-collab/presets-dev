export interface SpendRules {
  /** The most for one month, in the smallest unit, such as cents. null when there is no limit. */
  limit: number | null;
  /** At which percents of the limit people are told. */
  warnAt: number[];
  /** The ids of the people who are told. */
  tell: string[];
  /** Stop at the limit. Without it, people are only told. */
  stop: boolean;
}

export interface SpendDay {
  /** Everything since the first day of the month. */
  total: number;
  /** A day that is still to come. */
  isGuess: boolean;
}

/** With less than this, one busy day would decide the guess for the whole month. */
const daysForGuess = 3;

/** Every day of the month with the total until then. The days to come cost as much as the last seven did on average. */
export function addUpSpending(daily: number[], daysInMonth: number): SpendDay[] {
  const known = daily.slice(0, daysInMonth);
  const recent = known.slice(-7);
  const lately = recent.reduce((sum, amount) => sum + amount, 0);
  let spent = 0;
  const days: SpendDay[] = known.map((amount) => ({ total: (spent += amount), isGuess: false }));
  if (known.length < daysForGuess) return days;
  for (let ahead = 1; known.length + ahead <= daysInMonth; ahead++) days.push({ total: spent + Math.round((lately * ahead) / recent.length), isGuess: true });
  return days;
}

/** The first day on which the total reaches an amount. -1 when it does not. */
export const dayOf = (days: SpendDay[], amount: number) => days.findIndex(({ total }) => total >= amount);

export const partOf = (limit: number, percent: number) => Math.round((limit * percent) / 100);
