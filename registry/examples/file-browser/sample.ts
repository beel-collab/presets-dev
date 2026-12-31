import type { BrowserFile } from "@/components/presets/file-browser-state";

const mega = 1024 * 1024;

// Use your own pictures in your app.
const aurora = "/photos/aurora-960x720.webp";
const coast = "/photos/coast-960x720.webp";
const dune = "/photos/dune-960x720.webp";

// Sample content: the shared files of a software team that brings out a new version.
export const files: BrowserFile[] = [
  { id: "brand", name: "Brand", isFolder: true, changed: "2026-03-10" },
  { id: "contracts", name: "Contracts", isFolder: true, changed: "2026-02-20" },
  { id: "launch", name: "Launch 4.2", isFolder: true, changed: "2026-03-14" },
  { id: "research", name: "User research", isFolder: true, changed: "2026-03-12" },
  { id: "old", name: "Old roadmaps", isFolder: true, changed: "2025-11-03" },
  {
    id: "notes",
    name: "Release notes 4.2.docx",
    size: 0.4 * mega,
    changed: "2026-03-13",
    content: {
      type: "text",
      title: "Release notes 4.2",
      text: ["Out on 17 March, for everyone.", "Import people and projects from a CSV file, up to 50,000 rows.", "Sign in with a passkey instead of a password.", "The search in the member list is four times faster.", "Fixed: the export used UTC for all times. It now uses the time zone of your workspace."],
    },
  },
  {
    id: "budget",
    name: "Cloud costs 2026.xlsx",
    size: 88 * 1024,
    changed: "2026-03-02",
    content: {
      type: "table",
      rows: [
        ["Service", "January", "February"],
        ["Servers", "4,120", "4,385"],
        ["Database", "1,860", "1,910"],
        ["Storage", "640", "655"],
        ["AI models", "2,270", "3,040"],
        ["Total", "8,890", "9,990"],
      ],
    },
  },
  { id: "cover", name: "Launch cover.jpg", size: 3.8 * mega, changed: "2026-03-14", picture: aurora },
  { id: "social", name: "Social post.jpg", size: 2.6 * mega, changed: "2026-03-14", picture: dune },
  {
    id: "plan",
    name: "Launch plan, second version with the changes from Paige.docx",
    size: 32 * 1024,
    changed: "2026-03-11",
    content: { type: "text", title: "Launch plan", text: ["Monday: freeze the code and run all tests on the release branch.", "Tuesday, 10:00: 5 percent of the workspaces. At 14:00 everyone, if the error rate stays under 0.1 percent.", "Wednesday: the email, the changelog and the video."] },
  },
  { id: "voice", name: "Demo voice-over.mp3", size: 1.2 * mega, changed: "2026-03-06" },

  { id: "hosting", name: "Data processing agreement.pdf", folder: "contracts", size: 2.1 * mega, changed: "2026-02-20", content: { type: "text", title: "Data processing agreement", text: ["Personal data stays in the region that the customer chooses.", "The other side hears about a breach within 48 hours.", "All data is deleted 30 days after the contract ends."] } },
  { id: "audit", name: "Security audit.pdf", folder: "contracts", size: 0.6 * mega, changed: "2026-01-19", content: { type: "text", title: "Security audit", text: ["Two weeks in May, by an outside company.", "They get read access to the code and a copy of the test system."] } },
  { id: "office", name: "Office lease.pdf", folder: "contracts", size: 0.3 * mega, changed: "2025-09-08", content: { type: "text", title: "Office lease", text: ["The lease runs until 31 August 2028.", "Either side can end it with six months of notice."] } },
  { id: "wallpaper", name: "Background north.jpg", folder: "brand", size: 2.9 * mega, changed: "2026-03-10", picture: aurora },
  { id: "wallpaper-2", name: "Background coast.jpg", folder: "brand", size: 5.2 * mega, changed: "2026-02-28", picture: coast },
  { id: "wallpaper-3", name: "Background dune.jpg", folder: "brand", size: 4.1 * mega, changed: "2026-02-28", picture: dune },
  { id: "calls", name: "What 12 customers said.docx", folder: "research", size: 26 * 1024, changed: "2026-03-12", content: { type: "text", title: "What 12 customers said", text: ["Nine of twelve add their team from a spreadsheet, and do it by hand.", "Five gave up when the import stopped at 10,000 rows.", "Nobody asked for more charts."] } },
  { id: "survey", name: "Survey February.xlsx", folder: "research", size: 24 * 1024, changed: "2026-02-27", content: { type: "table", rows: [["Question", "Yes", "No"], ["Was the setup easy?", "214", "61"], ["Do you use the API?", "148", "127"], ["Do agents work in your team?", "173", "102"]] } },
  { id: "screens", name: "Screenshots", isFolder: true, folder: "launch", changed: "2026-03-12" },
  { id: "tasks", name: "Tasks.xlsx", folder: "launch", size: 61 * 1024, changed: "2026-03-14", content: { type: "table", rows: [["Task", "Who", "State"], ["Changelog", "Owen Adams", "Done"], ["Email to customers", "Paige Nash", "Done"], ["Demo video", "Sam Ortiz", "Today"], ["Docs for the import", "Lena Hoff", "Monday"]] } },
  { id: "slides", name: "Launch call.pptx", folder: "launch", size: 7.4 * mega, changed: "2026-03-05" },
  { id: "light", name: "Import, light.pdf", folder: "screens", size: 1.7 * mega, changed: "2026-03-12" },
  { id: "dark", name: "Import, dark.pdf", folder: "screens", size: 1.1 * mega, changed: "2026-03-12" },
];
