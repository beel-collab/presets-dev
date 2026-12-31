import type { MailAccount, MailFolder, MailLabel, MailMessage } from "@/components/presets/mail-sidebar-state";
import { AppLogo } from "@/registry/examples/logos/app-logo";

// Sample content: the mail of someone who leads a software team. One account is their own, the other is for customers.
export const sampleAccounts: MailAccount[] = [
  { id: "lena", name: "Lena", email: "lena@presets.example", color: "blue" },
  { id: "support", name: "Support", email: "help@presets.example", color: "green" },
];

export const sampleFolders: MailFolder[] = [
  { id: "inbox", title: "Inbox", counts: "unread", icon: "M5.5 5h13L21 13v5a1.5 1.5 0 0 1-1.5 1.500h-15A1.5 1.5 0 0 1 3 18v-5zM3 13h5l1.5 2.500h5L16 13h5" },
  { id: "drafts", title: "Drafts", counts: "all", isFixed: true, icon: "M4 20l1-4L16.5 4.500a2.1 2.1 0 0 1 3 3L8 19zM13 20h7" },
  { id: "sent", title: "Sent", isFixed: true, icon: "M20 4 10 14M20 4l-6.5 16L10 14l-6-3.500z" },
  { id: "archive", title: "Archive", icon: "M4 5h16v4H4zM5.5 9v10h13V9M10 13h4" },
  { id: "bin", title: "Bin", icon: "M4 7h16M9 7V4.500h6V7M6 7l1 12.500h10L18 7M10 11v5M14 11v5" },
];

export const sampleOwnFolders: MailFolder[] = [
  {
    id: "code",
    title: "Code",
    counts: "unread",
    inside: [
      { id: "reviews", title: "Reviews", counts: "unread" },
      { id: "releases", title: "Releases", counts: "unread" },
    ],
  },
  { id: "customers", title: "Customers", counts: "unread" },
  { id: "bills", title: "Bills", counts: "unread" },
];

export const sampleLabels: MailLabel[] = [
  { id: "today", title: "Today", color: "red" },
  { id: "waiting", title: "Waiting for an answer", color: "orange" },
  { id: "design", title: "Design", color: "purple" },
  { id: "hiring", title: "Hiring", color: "blue" },
];

const read = { isRead: true, labels: [] as string[] };
const fresh = { isRead: false, labels: [] as string[] };
const github = { from: "GitHub", logo: <AppLogo app="github" /> };
const figma = { from: "Figma", logo: <AppLogo app="figma" /> };
const linear = { from: "Linear", logo: <AppLogo app="linear" /> };
export const sampleMessages: MailMessage[] = [
  { id: "m1", account: "lena", folder: "inbox", ...fresh, labels: ["today"], ...github, subject: "Owen Adams asked for your review", text: "Keep the cart when people sign in, #482. 6 files changed, 148 lines added, 37 removed. All checks passed.", when: "10:42" },
  { id: "m2", account: "support", folder: "inbox", ...fresh, from: "Ines Duarte", subject: "Can we get an invoice for the whole year?", text: "We are 14 people now and accounting would like one invoice instead of twelve. Can we switch in the middle of a month?", when: "10:15" },
  { id: "m3", account: "lena", folder: "inbox", ...fresh, labels: ["design"], ...figma, subject: "Paige Nash left 3 comments in Checkout v2", text: "The total jumps when the discount is taken off. Could we keep the space free? The other two are about the wording.", when: "09:48" },
  { id: "m4", account: "lena", folder: "inbox", ...read, labels: ["waiting"], from: "Sam Ortiz", subject: "Launch on Tuesday or Thursday?", text: "Both work for me. On Tuesday the docs are not ready, on Thursday they are. Your call.", when: "09:05" },
  { id: "m5", account: "lena", folder: "inbox", ...fresh, ...linear, subject: "Your week: 4 done, 2 due", text: "Due on Friday: “Import from CSV stops at 10,000 rows” and “Empty state for the first project”.", when: "08:00" },
  { id: "m6", account: "support", folder: "inbox", ...read, from: "Noah Lindqvist", subject: "The export has the wrong time zone", text: "All times in the CSV file are in UTC. Our team is in Stockholm. Is there a setting that I missed?", when: "Yesterday" },
  { id: "m7", account: "lena", folder: "inbox", ...fresh, labels: ["hiring"], from: "Mira Solberg", subject: "Two people for the frontend role", text: "Both know React well, and one of them built a design system. Do you have 30 minutes on Wednesday?", when: "Yesterday" },
  { id: "m8", account: "support", folder: "inbox", ...read, from: "Alice Osborn", subject: "It works now, thank you", text: "The new key fixed it. The agent runs every night again.", when: "Mar 13" },

  { id: "m9", account: "lena", folder: "reviews", ...fresh, ...github, subject: "Claude Code opened a pull request", text: "Update the date library and its 11 uses, #479. All checks passed. Waiting for your review.", when: "Mar 12" },
  { id: "m10", account: "lena", folder: "reviews", ...read, ...github, subject: "Sam Ortiz approved #476", text: "Faster search in the member list. Ready to merge.", when: "Mar 10" },
  { id: "m11", account: "lena", folder: "releases", ...fresh, ...github, subject: "Version 4.2.0 is out", text: "Import from CSV, passkeys, and 14 fixes.", when: "Mar 11" },
  { id: "m12", account: "support", folder: "customers", ...fresh, from: "Tomas Berg", subject: "Sign in with our own accounts", text: "Before we move all 60 people over: does it work with our company login, and who sets it up?", when: "Mar 11" },
  { id: "m13", account: "support", folder: "customers", ...read, from: "Holly Shaw", subject: "Notes from our call", text: "We start with two teams in April. You send us the security papers this week.", when: "Mar 9" },
  { id: "m14", account: "lena", folder: "bills", ...read, from: "Billing", subject: "Your invoice for February", text: "12 seats and 41 hours of build time. We take $318.40 from your card on March 25.", when: "Mar 4" },
  { id: "m15", account: "support", folder: "drafts", ...read, from: "To Ines Duarte", subject: "One invoice for the year", text: "Yes, you can switch at any time. We count the days you already paid.", when: "10:31" },
  { id: "m16", account: "lena", folder: "drafts", ...read, from: "To Mira Solberg", subject: "Wednesday", text: "Wednesday at 14:00 works. Could you send me", when: "09:20" },
  { id: "m17", account: "lena", folder: "sent", ...read, from: "To Sam Ortiz", subject: "Plan for the launch", text: "Here is the list. The changelog and the email are done, the video is missing.", when: "Mar 12" },
  { id: "m18", account: "lena", folder: "archive", ...read, from: "Owen Adams", subject: "What we learned from the outage", text: "Three things to change. The first one is already merged.", when: "Feb 26" },
  { id: "m19", account: "support", folder: "bin", ...fresh, from: "SEO Experts", subject: "Your website is on page 9", text: "We can bring you to page 1 in a week.", when: "Mar 8" },
];
