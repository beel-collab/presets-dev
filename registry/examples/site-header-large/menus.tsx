import type { NavigationItem } from "@/components/presets/navigation-menu";

const nightPhoto = "/photos/aurora-560x328.webp";
const coastPhoto = "/photos/coast-560x328.webp";

export const signIn = { label: "Sign in", href: "#sign-in" };
export const action = { label: "Start for free", href: "#start" };

export const menus: NavigationItem[] = [
  {
    label: "Product",
    groups: [
      {
        label: "Build",
        links: [
          { label: "Deployments", href: "#deployments", description: "Every push goes live by itself.", icon: <Icon d="M12 16V5M7.5 9.5 12 5l4.5 4.5M5 15.5V19h14v-3.5" /> },
          { label: "Previews", href: "#previews", description: "Try a change before it is live.", icon: <Icon d="M3 12s3.3-6 9-6 9 6 9 6-3.3 6-9 6-9-6-9-6ZM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" /> },
          { label: "Databases", href: "#databases", description: "Ready in one click.", icon: <Icon d="M5 7c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3ZM5 7v10c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" /> },
        ],
      },
      {
        label: "Run",
        links: [
          { label: "Agents", href: "#agents", description: "Give them a job and a time.", icon: <Icon d="M5 9h14v10H5ZM12 9V5M9.5 13.5v1M14.5 13.5v1M12 5h.01" /> },
          { label: "Logs", href: "#logs", description: "Find out what happened.", icon: <Icon d="M5 6h14M5 10h9M5 14h14M5 18h6" /> },
          { label: "Alerts", href: "#alerts", description: "Know it before your customers.", icon: <Icon d="M6.5 10a5.5 5.5 0 0 1 11 0c0 5 2 6 2 6h-15s2-1 2-6ZM10 19.5a2.2 2.2 0 0 0 4 0" /> },
        ],
      },
    ],
    feature: { label: "Agents that work at night", href: "#night", badge: "New", description: "You read what they did in the morning.", picture: <img src={nightPhoto} alt="" /> },
  },
  {
    label: "Who it’s for",
    groups: [
      {
        label: "Teams",
        links: [
          { label: "Startups", href: "#startups", description: "From the first idea to customers." },
          { label: "Agencies", href: "#agencies", description: "One place for every client." },
          { label: "Large companies", href: "#companies", description: "Your own sign-in and rules." },
        ],
      },
      {
        label: "Projects",
        links: [
          { label: "Online shops", href: "#shops", description: "Fast, also on a sale day." },
          { label: "Internal tools", href: "#tools", description: "Only for people in your team." },
          { label: "Websites", href: "#websites", description: "Change a text in a minute." },
        ],
      },
    ],
    feature: { label: "Live twenty times a day", href: "#lumen-labs", badge: "Story", description: "How Lumen Labs stopped waiting.", picture: <img src={coastPhoto} alt="" /> },
  },
  {
    label: "Help",
    groups: [
      {
        links: [
          { label: "Guides", href: "#guides", description: "Short steps for common jobs." },
          { label: "Help center", href: "#help", description: "Answers to 200 questions." },
          { label: "Talk to us", href: "#contact", description: "Every day from 8 to 20." },
        ],
      },
    ],
  },
  { label: "Pricing", href: "#pricing" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
