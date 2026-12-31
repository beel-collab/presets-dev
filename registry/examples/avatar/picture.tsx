import { Avatar } from "@/components/presets/avatar";
import { photos } from "./photos";

export default function AvatarPicture() {
  return (
    <div className="flex items-center gap-3">
      <Avatar name="Maya Lind" src={photos.maya} size="lg" />
      {/* This address does not work, so the letters show. */}
      <Avatar name="Jonas Weber" src="data:image/png;base64,none" size="lg" />
    </div>
  );
}
