import type { Page } from "@/components/presets/app-sidebar-content";
import type { Task } from "@/components/presets/kanban-state";
import { photos } from "@/registry/examples/cover-flow/photos";

// Sample content: a software team that gets its agents ready for a first group of customers.
export const today = "2027-01-14";
export const people = ["Lena Hoff", "Owen Adams", "Paige Nash", "Sam Ortiz", "Mira Solberg"];

const steps = (all: string[], done: number) => all.map((text, index) => ({ id: `${index}`, text, done: index < done }));

/** The order of the list is the order on the board. */
export const sampleTasks: Task[] = [
  { id: "1", column: "todo", title: "Limit how long one agent run can take", area: "API", owner: "Owen Adams", due: "2027-01-18", note: "Stop after 30 minutes and keep the log. Tell the person why it stopped.", steps: steps(["Add the limit", "Show a clear message"], 0) },
  { id: "2", column: "todo", title: "Write the guides for the first run", area: "Docs", owner: "Paige Nash", due: "2027-01-22", steps: steps(["Set up", "Permissions", "Costs", "Common errors"], 1) },
  { id: "3", column: "todo", title: "Test the approval step on phones", area: "Testing", owner: "Sam Ortiz", due: "2027-01-26" },
  { id: "4", column: "todo", title: "Choose the icons for run states", area: "Design" },
  { id: "5", column: "todo", title: "Show the cost of a run while it is still going, and the total at the end", area: "Dashboard", owner: "Mira Solberg", due: "2027-01-29", steps: steps(["Count tokens", "Add the price", "Live number", "Total", "Export"], 2) },
  { id: "6", column: "doing", title: "Header picture for the launch page", area: "Design", owner: "Sam Ortiz", due: "2027-01-15", picture: photos.aurora(640, 300), note: "Dark and calm, so white text is easy to read on it.", steps: steps(["Collect ideas", "Pick three", "Large screen", "Phone", "Dark mode", "Check the contrast", "Make the file smaller"], 5) },
  { id: "7", column: "doing", title: "Fix runs that stay on “Waiting”", area: "API", owner: "Mira Solberg", due: "2027-01-12", note: "It happens when two runs of the same project start in the same second." },
  { id: "8", column: "doing", title: "Build the list of all runs", area: "Dashboard", owner: "Lena Hoff", due: "2027-01-19", steps: steps(["Rows", "Filters", "Empty page", "Loading"], 2) },
  { id: "9", column: "review", title: "Approval step, three drafts", area: "Design", owner: "Lena Hoff", due: "2027-01-14", note: "Owen likes the second one. Decide together on Thursday." },
  { id: "10", column: "review", title: "Guide for agent permissions", area: "Docs", owner: "Paige Nash", due: "2027-01-16", steps: steps(["Write", "Shorten", "Try every example"], 2) },
  { id: "11", column: "done", title: "Decide what an agent may do alone", area: "API", owner: "Lena Hoff", due: "2027-01-08", steps: steps(["Ask five customers", "Write the rules"], 2) },
  { id: "12", column: "done", title: "Test projects for ten customers", area: "Testing", owner: "Sam Ortiz", due: "2027-01-11" },
  { id: "13", column: "done", title: "Find the slowest pages of the dashboard", area: "Dashboard", owner: "Mira Solberg" },
  { id: "14", column: "done", title: "Set the date with the support team", area: "Docs", owner: "Owen Adams", due: "2027-01-06" },
];

export const pages: Page[] = [
  { label: "Inbox", href: "#inbox", icon: "M4 5h16v14H4zM4 13h4.5l1.5 2.5h4l1.5-2.5H20" },
  { label: "My work", href: "#my-work", icon: "M5 6.5l1.5 1.5L9 5M5 13.5l1.5 1.5L9 12M12.5 7H20M12.5 14H20M12.5 20H20M5.5 20H7" },
  { label: "Calendar", href: "#calendar", icon: "M4 6h16v14H4zM4 10.5h16M8.5 3.5V7M15.5 3.5V7" },
  { label: "Customers", href: "#customers", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" },
];
