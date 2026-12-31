import type { ComponentDocs } from "./types";

export const banner: ComponentDocs = {
  name: "banner",
  whenToUse: [
    "News for everyone who opens the site, such as a release, an event or planned downtime.",
    "An offer that ends at a real date.",
  ],
  whenNotToUse: [
    "Something about one page or one person's account. Use an alert.",
    "Saying that something just worked. Use a toast.",
    "More than about four messages. Nobody reads them all, so pick the ones that matter.",
  ],
  examples: [
    { title: "A few messages", description: "People page through them. They never move by themselves.", file: "examples/banner/basic.tsx" },
    { title: "Until a date", description: "Shows days and hours first, and seconds on the last day.", file: "examples/banner/countdown.tsx" },
    { title: "Quiet colors", description: "Change the colors with className, and control open.", file: "examples/banner/quiet.tsx" },
  ],
  parts: [
    {
      name: "Banner",
      props: [
        { name: "messages", type: "{ id, text, link?, until?, untilLabel? }[]", description: "What it says. link is { label, href }. until is a Date or a date string." },
        { name: "open", type: "boolean", description: "Whether it is on the page, when you control it." },
        { name: "defaultOpen", type: "boolean", default: "true", description: "Whether it starts on the page. Pass false when people closed it before." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when people close it. Save it here." },
        { name: "className", type: "string", description: "Change the colors here, such as rounded-lg bg-blue-soft text-blue-ink." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the link, the previous and next buttons, and the close button." },
    { keys: "Enter or Space", action: "Presses the button. After closing, focus goes to the next control on the page." },
  ],
  accessibility: [
    "It is a region named Announcement. Change the name with aria-label when a page has two.",
    "Screen readers say the new message after paging. The time that is left is not read out every second.",
  ],
  aiNotes: [
    "Closing is not saved by itself. onOpenChange is a function, so write a small client component around Banner that saves it. Put the id of the news in the saved name, so the next news shows again.",
    "Pages made by a server: save it in a cookie, read the cookie on the server and pass defaultOpen={false}. Then a closed banner is never in the page, so nothing flashes.",
    "Static pages: save it in localStorage, and add a small script to the head that sets document.documentElement.dataset.banner = \"closed\" when it is there. Give Banner className=\"in-data-[banner=closed]:hidden\". Do not read localStorage in an effect, the banner would show for a moment.",
    "Put it above the site header, as the first thing in the body.",
    "Give until a real date with a time zone, such as \"2027-03-01T18:00:00Z\". A countdown that starts over for each visitor is a lie.",
    "A message goes away when its time is over, and the banner folds when none are left. Also remove old messages from your list, or they show until the page runs.",
  ],
  related: ["alert", "toast", "site-header", "cookie-banner", "trial-banner"],
};
