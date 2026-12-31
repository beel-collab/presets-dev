import type { ReactNode } from "react";
import type { App } from "@/registry/examples/logos/app-logo";

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export const icons: Record<string, ReactNode> = {
  home: <Icon path="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z" />,
  projects: <Icon path="m12 3.5 8 4.25v8.5l-8 4.25-8-4.25v-8.5zM4 7.75 12 12l8-4.25M12 12v8.5" />,
  chat: <Icon path="M4 5h16v11h-8l-4.5 3.5V16H4z" />,
  me: <Icon path="M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5a7.5 7.5 0 0 1 15 0" />,
};

/** With app it shows a logo, with isPerson the first letters of a name, and else the sign of a project. */
type Row = { title: string; note: string; app?: App; isPerson?: boolean };

// Sample content: the phone app of a platform where software teams build and run their projects.
export const pages: { value: string; label: string; title: string; count: number; rows: Row[] }[] = [
  { value: "home", label: "Home", title: "Waiting for you", count: 0, rows: [{ title: "Keep the cart at sign-in", note: "Owen Adams asked for your review", app: "github" }, { title: "Import stops at 10,000 rows", note: "Due on Friday", app: "linear" }] },
  { value: "projects", label: "Projects", title: "Your projects", count: 0, rows: [{ title: "Checkout", note: "Live, version 4.2.0" }, { title: "Help agent", note: "Live, 312 answers today" }] },
  { value: "chat", label: "Chat", title: "Chat", count: 2, rows: [{ title: "Paige Nash", note: "The new empty state is ready", isPerson: true }, { title: "Sam Ortiz", note: "Tuesday or Thursday for the launch?", isPerson: true }] },
  { value: "me", label: "Me", title: "Lena Hoff", count: 0, rows: [{ title: "2 projects", note: "Both are live" }] },
];
