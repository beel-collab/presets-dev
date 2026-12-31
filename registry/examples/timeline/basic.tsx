import { Timeline } from "@/components/presets/timeline";

const events = [
  { id: "7", at: "2026-05-14T15:42:00Z", title: "approved the budget", person: { name: "Lena Hoff" } },
  {
    id: "6",
    at: "2026-05-14T13:05:00Z",
    title: "left a comment",
    person: { name: "Owen Adams" },
    details: "The new checkout takes two steps less. Can we show the shipping cost before people enter their address?",
  },
  { id: "5", at: "2026-05-14T09:12:00Z", title: "Status changed from Planned to In progress", icon: <Icon path="M4 12h15m-6-6 6 6-6 6" /> },
  { id: "4", at: "2026-05-13T16:30:00Z", title: "added 3 files", person: { name: "Paige Nash" }, details: "Checkout flow.fig, Copy review.docx and Prices May.csv" },
  { id: "3", at: "2026-05-13T10:20:00Z", title: "Due date moved to May 28", icon: <Icon path="M7 3v3m10-3v3M4 9.5h16M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5Z" /> },
  { id: "2", at: "2026-05-11T08:01:00Z", title: "created the project", person: { name: "Lena Hoff" } },
];

export default function TimelineBasic() {
  return <Timeline events={events} timeZone="UTC" className="max-w-lg" />;
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
