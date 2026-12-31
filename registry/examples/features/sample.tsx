import type { FeaturesProps } from "@/components/presets/features";
import { Icon, ListPicture, SearchPicture } from "./pictures";

// Sample content: a tool that plans releases.
export const releaseFeatures: FeaturesProps = {
  title: "Less chasing, more shipping",
  text: "The parts your team uses every day, and nothing you have to set up first.",
  features: [
    { title: "One list for everyone", description: "Design, engineering and support work from the same plan.", color: "blue", picture: <ListPicture /> },
    { title: "Search that finds it", description: "Look up any task, file or comment in a few letters.", color: "purple", picture: <SearchPicture /> },
    { title: "Updates in one place", description: "See what changed since yesterday without asking around.", color: "orange", icon: <Icon path="M22 12h-4l-3 9L9 3l-3 9H2" /> },
    { title: "Private when you need it", description: "Choose who can see each project, down to one person.", color: "teal", icon: <Icon path="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4" /> },
    { title: "Works with your calendar", description: "Due dates show up next to your meetings.", color: "pink", icon: <Icon path="M4 5h16v16H4zM4 10h16M8 3v4M16 3v4" /> },
    { title: "Yours to take away", description: "Export everything to a file whenever you want.", color: "yellow", icon: <Icon path="M12 3v12M7 10l5 5 5-5M4 21h16" /> },
  ],
};
