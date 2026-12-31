import { PresenceStack } from "@/components/presets/presence-stack";

const people = ["Lena Hoff", "Owen Adams", "Paige Nash", "Sam Ortiz", "Holly Shaw", "Noah Lindqvist", "Ines Duarte", "Tomas Berg"].map((name, index) => ({ name, away: index === 2 }));

export default function PresenceStackSizes() {
  return (
    <div className="grid gap-6">
      <PresenceStack people={people} size="lg" max={4} />
      <PresenceStack people={people.slice(0, 3)} />
      <PresenceStack people={people} size="sm" max={3} hideText />
    </div>
  );
}
