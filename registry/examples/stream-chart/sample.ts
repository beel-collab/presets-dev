export const kinds = ["Agents", "Deployments", "Sign-in", "Billing", "Domains"];

const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const bump = (month: number, top: number, wide: number) => Math.exp(-(((month - top) / wide) ** 2));

/** Support questions for three years. Agents grow, sign-in had a hard summer with the second step, and billing comes with the yearly invoices. */
export const asked = Array.from({ length: 36 }, (_, index) => {
  const month = index % 12;
  const wave = (speed: number, size: number) => Math.sin(index * speed) * size;
  return {
    label: `${names[month]} ${2024 + Math.floor(index / 12)}`,
    values: [
      150 + index * 21 + wave(1.7, 32),
      760 - index * 6 + wave(1.3, 38),
      170 + bump(index, 17, 2.6) * 460 + wave(0.9, 18),
      180 + (bump(month, 11.5, 1.5) + bump(month, -0.5, 1.5)) * 260 + wave(1.1, 20),
      230 + wave(0.7, 30),
    ].map(Math.round),
  };
});
