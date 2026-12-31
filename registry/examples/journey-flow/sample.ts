import type { Journey } from "@/components/presets/journey-flow";

const way = (people: number, ...screens: string[]): Journey => ({ people, screens });

// Sample content: from the start page of a platform to the first app that is live. Invited people come through a link from a colleague.
export const firstVisit: Journey[] = [
  way(3120, "Home", "Templates", "New project", "Connect code", "Deploy", "Live app"),
  way(2940, "Home", "Templates", "New project", "Connect code"),
  way(1460, "Home", "Templates"),
  way(1280, "Home"),
  way(1130, "Home", "New project"),
  way(940, "Home", "New project", "Connect code", "Deploy", "Live app"),
  way(870, "Docs", "New project", "Connect code"),
  way(760, "Home", "Templates", "New project"),
  way(620, "Docs"),
  way(540, "Docs", "New project", "Connect code", "Deploy", "Live app"),
  way(510, "Home", "Templates", "New project", "Connect code", "Deploy"),
  way(430, "Home", "Demo app", "Live app"),
  way(410, "Home", "Demo app"),
  way(280, "Help", "New project"),
  way(240, "Help"),
  way(190, "Home", "Templates", "Help"),
  way(120, "Home", "Templates", "Templates", "New project", "Connect code"),
];
export const invited: Journey[] = [
  way(2480, "Home", "Templates", "New project", "Connect code", "Deploy", "Live app"),
  way(460, "Home", "Templates", "New project", "Connect code"),
  way(720, "Home", "Templates"),
  way(640, "Home"),
  way(530, "Home", "New project"),
  way(880, "Home", "New project", "Connect code", "Deploy", "Live app"),
  way(150, "Docs", "New project", "Connect code"),
  way(410, "Home", "Templates", "New project"),
  way(210, "Docs"),
  way(590, "Docs", "New project", "Connect code", "Deploy", "Live app"),
  way(330, "Home", "Templates", "New project", "Connect code", "Deploy"),
  way(260, "Home", "Demo app", "Live app"),
  way(150, "Help", "New project"),
  way(110, "Help"),
];
