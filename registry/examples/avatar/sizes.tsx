import { Avatar } from "@/components/presets/avatar";

export default function AvatarSizes() {
  return (
    <div className="flex items-center gap-4">
      <Avatar name="Paige Nash" size="sm" status="online" />
      <Avatar name="Paige Nash" status="online" />
      <Avatar name="Paige Nash" size="lg" status="online" />
      <Avatar name="Paige Nash" size="xl" status="online" />
    </div>
  );
}
