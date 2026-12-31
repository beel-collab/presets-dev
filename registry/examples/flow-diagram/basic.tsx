import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { FlowDiagram, type FlowLink, type FlowNode } from "@/components/presets/flow-diagram";
import { AppLogo } from "@/registry/examples/logos/app-logo";
import { Icon } from "./icons";

const nodes: FlowNode[] = [
  { id: "github", label: "GitHub", detail: "214 today", icon: <AppLogo app="github" /> },
  { id: "agents", label: "Agents", detail: "1,380 today", icon: <Icon name="terminal" /> },
  { id: "nightly", label: "Nightly run", detail: "Starts at 2 AM", icon: <Icon name="clock" /> },
  { id: "builds", label: "Builds", detail: "All checks passed", icon: <Icon name="box" /> },
  { id: "previews", label: "Previews", detail: "46 are open", icon: <Icon name="eye" /> },
  { id: "live", label: "Live app", detail: "Up to date", icon: <Icon name="window" /> },
  { id: "notes", label: "Release notes", detail: "38 are waiting", icon: <Icon name="paper" /> },
  { id: "backup", label: "Backup", detail: "Next copy at 6 PM", icon: <Icon name="disk" /> },
  { id: "mail", label: "Email list", detail: "No answer since 2 PM", icon: <Icon name="mail" />, failed: true },
];

const links: FlowLink[] = [
  { from: "github", to: "builds", state: "moving", label: "3/min" },
  { from: "agents", to: "builds", state: "moving", label: "18/min" },
  { from: "nightly", to: "builds" },
  { from: "builds", to: "previews", state: "moving", label: "21/min" },
  { from: "builds", to: "live", state: "moving", label: "4/min" },
  { from: "builds", to: "notes", state: "moving", label: "2/min" },
  { from: "live", to: "backup" },
  { from: "notes", to: "mail", state: "failed" },
];

export default function FlowDiagramBasic() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Release notes do not reach the email list</CardTitle>
        <CardDescription>Where every change goes right now</CardDescription>
      </CardHeader>
      <FlowDiagram label="Where every change goes" nodes={nodes} links={links} className="py-3" />
    </Card>
  );
}
