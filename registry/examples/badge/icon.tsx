import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";

export default function BadgeIcon() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Badge size="lg" variant="purple">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2.5 14.8 9.2 21.5 12l-6.7 2.8L12 21.5l-2.8-6.7L2.5 12l6.7-2.8z" />
        </svg>
        Pro plan
      </Badge>
      <Badge size="lg" variant="secondary" className="ps-1">
        <Avatar name="Lena Hoff" aria-hidden="true" className="size-5 text-[0.5625rem]" />
        Lena Hoff
      </Badge>
      <Badge size="lg" variant="blue" className="tabular-nums">
        12 new
      </Badge>
    </div>
  );
}
