"use client";

import { ProjectBoard } from "@/components/presets/project-board";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { leads, links, sampleProjects, today } from "./sample";

// Stands in for your server.
const save = () => new Promise<void>((resolve) => setTimeout(resolve, 400));

export default function ProjectBoardBasic() {
  return (
    <ProjectBoard
      today={today}
      me="Lena Hoff"
      leads={leads}
      projects={sampleProjects}
      company="Presets"
      logo={<PresetsLogo />}
      links={links}
      current="#projects"
      user={{ name: "Lena Hoff", email: "lena@presets.example" }}
      onSave={save}
      onSignOut={save}
    />
  );
}
