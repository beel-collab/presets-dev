import type { SettingsPage, SettingValue } from "@/components/presets/settings-search-pages";

const choices = (...labels: string[]) => labels.map((label) => ({ value: label, label }));

// Sample content: a shop. Good keywords are the words people use for a thing, not its real name.
export const pages: SettingsPage[] = [
  {
    name: "General",
    description: "Your language, time and money.",
    icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c5 5.5 5 12.5 0 18M12 3c-5 5.5-5 12.5 0 18",
    settings: [
      { id: "language", name: "Language", description: "For menus, emails and invoices.", type: "choice", choices: choices("English", "Deutsch", "Español", "Français"), keywords: "translate german spanish french" },
      { id: "time-zone", name: "Time zone", description: "Orders and reports use this time.", type: "choice", choices: choices("Berlin", "Lisbon", "New York", "Tokyo"), keywords: "clock hour city" },
      { id: "week", name: "Week starts on", description: "In calendars and weekly reports.", type: "choice", choices: choices("Monday", "Sunday"), keywords: "calendar first day" },
      { id: "currency", name: "Currency", description: "For prices, payments and reports.", type: "choice", choices: choices("EUR", "GBP", "USD"), keywords: "money euro pound dollar" },
      { id: "units", name: "Weight", description: "For parcels and products.", type: "choice", choices: choices("Kilos", "Pounds"), keywords: "units kg lb measure" },
    ],
  },
  {
    name: "Appearance",
    description: "How the app looks on this device.",
    icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 3v18M12 8h7.5M12 13h8.5M12 18h5",
    settings: [
      { id: "theme", name: "Theme", description: "Auto follows your device.", type: "choice", choices: choices("Auto", "Light", "Dark"), keywords: "dark mode night black white color look" },
      { id: "text-size", name: "Text size", description: "Changes all text in the app.", type: "choice", choices: choices("Small", "Normal", "Large"), keywords: "font bigger zoom read" },
      { id: "motion", name: "Less motion", description: "Things change at once, without moving.", type: "switch", keywords: "animation effects dizzy" },
      { id: "photos", name: "Photos in lists", description: "Turn it off to fit more rows.", type: "switch", keywords: "pictures images compact dense" },
    ],
  },
  {
    name: "Notifications",
    description: "What we tell you, and how.",
    icon: "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 21h4",
    settings: [
      { id: "sounds", name: "Sound for new orders", description: "A short ring when an order comes in.", type: "switch", keywords: "noise mute volume quiet" },
      { id: "late", name: "Late orders", description: "We remind you when nothing happened.", type: "choice", choices: choices("Never", "After a day", "After three days"), keywords: "notification alert overdue remind" },
      { id: "stock", name: "Low stock", description: "An email when five or fewer are left.", type: "switch", keywords: "inventory empty sold out" },
      { id: "summary", name: "Weekly summary", description: "Every Monday morning by email.", type: "switch", keywords: "report numbers newsletter" },
    ],
  },
  {
    name: "Orders",
    description: "What happens after someone buys.",
    icon: "M5 8h14l1 12H4zM8.5 8V7a3.5 3.5 0 0 1 7 0v1",
    settings: [
      { id: "accept", name: "Accept orders by themselves", description: "Turn it off to look at each one first.", type: "switch", keywords: "automatic confirm approve" },
      { id: "pickup", name: "Pickup in the shop", description: "People can choose it at checkout.", type: "switch", keywords: "collect store delivery shipping" },
      { id: "slip", name: "Print a slip for each order", description: "On the printer in the back office.", type: "switch", keywords: "paper printer receipt" },
    ],
  },
  {
    name: "Privacy",
    description: "Your data, and who sees it.",
    icon: "M12 3l7 2.5V11c0 5-3 8-7 10-4-2-7-5-7-10V5.5zM9 12l2 2 4-4",
    settings: [
      { id: "last-seen", name: "Show when I was last here", description: "Only people in your team can see it.", type: "switch", keywords: "online status active" },
      { id: "usage", name: "Share how I use the app", description: "It helps us find what does not work.", type: "switch", keywords: "analytics tracking statistics cookies" },
      { id: "export", name: "Get a copy of my data", description: "We send a link by email.", type: "link", link: { href: "#export", label: "Get a copy" }, keywords: "download export backup gdpr" },
      { id: "delete", name: "Delete my account", description: "We ask once more before that.", type: "link", link: { href: "#delete-account", label: "Delete" }, keywords: "remove close cancel leave" },
    ],
  },
];

export const values: Record<string, SettingValue> = {
  language: "English",
  "time-zone": "Berlin",
  week: "Monday",
  currency: "EUR",
  units: "Kilos",
  theme: "Auto",
  "text-size": "Normal",
  motion: false,
  photos: true,
  sounds: true,
  late: "After a day",
  stock: true,
  summary: false,
  accept: true,
  pickup: true,
  slip: false,
  "last-seen": true,
  usage: false,
};
