import { Badge } from "@/components/presets/badge";

export default function BadgeVariants() {
  return (
    <div className="flex max-w-sm flex-wrap items-center justify-center gap-2.5">
      <Badge>New</Badge>
      <Badge variant="green">Paid</Badge>
      <Badge variant="blue">In review</Badge>
      <Badge variant="yellow">Waiting</Badge>
      <Badge variant="orange">Overdue</Badge>
      <Badge variant="destructive">Failed</Badge>
      <Badge variant="purple">Design</Badge>
      <Badge variant="pink">Event</Badge>
      <Badge variant="teal">Research</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="outline">Beta</Badge>
    </div>
  );
}
