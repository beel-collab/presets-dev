import type { CreditCard } from "@/components/presets/credit-card-stack";

/** The mark of the sample company, in the color of the words around it. Use your own. */
const mark = (
  <svg viewBox="0 0 100 100" fill="currentColor">
    <path d="M4 0H7a40 40 0 0 1 40 40a3 3 0 0 0 6 0V4a4 4 0 0 1 4-4H96a4 4 0 0 1 4 4V7a40 40 0 0 1-40 40a3 3 0 0 0 0 6H96a4 4 0 0 1 4 4V96a4 4 0 0 1-4 4H93a40 40 0 0 1-40-40a3 3 0 0 0-6 0V96a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V93a40 40 0 0 1 40-40a3 3 0 0 0 0-6H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z" />
  </svg>
);

export const cards: CreditCard[] = [
  { id: "travel", name: "Travel card", last4: "7702", holder: "Lena Hoff", expires: "03/28", color: "brass", logo: mark },
  { id: "shared", name: "Shared with Owen", last4: "1956", holder: "Lena Hoff", expires: "11/27", color: "blue", logo: mark },
  { id: "studio", name: "Team card", last4: "3084", holder: "Lena Hoff", expires: "06/30", color: "graphite", logo: mark },
  { id: "everyday", name: "Everyday card", last4: "4417", holder: "Lena Hoff", expires: "09/29", color: "steel", logo: mark },
];
