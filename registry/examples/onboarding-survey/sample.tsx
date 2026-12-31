import type { SetupStep, SurveyAnswers, SurveyQuestion } from "@/components/presets/onboarding-survey";
import { AppLogo } from "../logos/app-logo";

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export const questions: SurveyQuestion[] = [
  {
    id: "product",
    name: "Product",
    title: "What are you building?",
    options: [
      { id: "web", label: "Web app", icon: <Icon path="M3 5h18v14H3zM3 9.5h18" /> },
      { id: "mobile", label: "Mobile app", icon: <Icon path="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2" /> },
      { id: "api", label: "API", icon: <Icon path="m8 7-5 5 5 5M16 7l5 5-5 5" /> },
      { id: "agents", label: "AI agents", icon: <Icon path="M5 8.5h14V19H5zM12 8.5V5M9.5 13v1.5M14.5 13v1.5M2.5 12.5v3M21.5 12.5v3" /> },
    ],
  },
  {
    id: "team",
    name: "Team size",
    title: "How many people work on it?",
    options: [
      { id: "1", label: "Just me", icon: <Icon path="M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c0-3.5 3.3-6 7.5-6s7.5 2.5 7.5 6" /> },
      { id: "5", label: "2 to 5", icon: <Icon path="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" /> },
      { id: "20", label: "6 to 20", icon: <Icon path="M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5M5 11.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 11.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM1.5 17c0-1.8 1.3-3 3.2-3M22.5 17c0-1.8-1.3-3-3.2-3" /> },
      { id: "more", label: "More than 20", icon: <Icon path="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3" /> },
    ],
  },
  {
    id: "start",
    name: "Your work",
    title: "Where is your work now?",
    options: [
      { id: "github", label: "On GitHub", icon: <AppLogo app="github" /> },
      { id: "vercel", label: "On Vercel", icon: <AppLogo app="vercel" /> },
      { id: "figma", label: "In Figma", icon: <AppLogo app="figma" /> },
      { id: "empty", label: "Nothing yet", icon: <Icon path="M14 3H6v18h12V7zM14 3v4h4M12 11v6M9 14h6" /> },
    ],
  },
];

const products: Record<string, string> = { web: "a web app", mobile: "a mobile app", api: "an API", agents: "AI agents" };
const starts: Record<string, string> = { github: "Connecting GitHub", vercel: "Connecting Vercel", figma: "Connecting Figma" };

// Stands in for your server.
const wait = () => new Promise((resolve) => setTimeout(resolve, 900));

export function setup({ product, team, start }: SurveyAnswers): SetupStep[] {
  return [
    { label: product ? `Creating a workspace for ${products[product]}` : "Creating your workspace", run: wait },
    ...(team === "1" ? [] : [{ label: "Making a link to invite your team", run: wait }]),
    { label: (start && starts[start]) ?? "Creating an empty project", run: wait },
  ];
}
