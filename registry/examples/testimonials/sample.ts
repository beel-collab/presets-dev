import type { Testimonial } from "@/components/presets/testimonials";
import { photos } from "./photos";

export const customerQuotes: Testimonial[] = [
  {
    quote: "We used to plan every release for a Thursday night. Since May, we ship at noon, and nobody stays late.",
    name: "Elena Marsh",
    role: "Head of Platform, Fjord Bank",
    picture: { src: photos.lake(1100, 960), alt: "A turquoise lake between dark trees and steep mountains" },
  },
  {
    quote: "Our clients open one link and see the change. That ended forty emails a week.",
    name: "Tomas Reyes",
    role: "Developer, Nordlys Studio",
    picture: { src: photos.aurora(480, 640), alt: "Green northern lights over snowy mountains and still water" },
  },
  {
    quote: "New people ship their first fix on day one. I no longer write a setup guide for them.",
    name: "Anna Knight",
    role: "CTO, Harbor Finance",
    picture: { src: photos.coast(480, 640), alt: "Steep green cliffs beside a beach and a turquoise sea" },
  },
];

export const teamQuotes: Testimonial[] = [
  {
    quote: "We used to spend Monday morning working out what everyone was doing. Now we open the list, see it, and get started.",
    name: "Elena Marsh",
    role: "Head of Product, Fernley",
  },
  {
    quote: "Support finally knows what is coming before our customers ask.",
    name: "Tomas Reyes",
    role: "Support Lead, Oakline",
  },
  {
    quote: "Setup took one afternoon. Nobody has asked for the old spreadsheet since.",
    name: "Anna Knight",
    role: "Operations, Tidewell",
  },
];
