import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cva, type VariantProps } from "class-variance-authority";
import { type Status, StatusDot } from "@/components/presets/status-dot";
import { cn } from "@/lib/utils";

const avatarVariants = cva(
  "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-secondary font-medium text-secondary-foreground select-none",
  {
    variants: {
      size: {
        sm: "size-7 text-[0.6875rem]",
        default: "size-9 text-xs",
        lg: "size-12 text-base",
        xl: "size-16 text-xl",
      },
    },
    defaultVariants: { size: "default" },
  },
);

/** The first letters of the first and last word. */
function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((word) => Array.from(word)[0]).join("").toUpperCase();
}

export interface AvatarProps
  extends Omit<BaseAvatar.Root.Props, "className" | "children">,
    VariantProps<typeof avatarVariants> {
  className?: string;
  /** The person or team. Screen readers say it, and its first letters show when there is no picture. */
  name: string;
  /** The address of the picture. */
  src?: string;
  /** Adds a small sign for what the person is doing now. Each status has its own shape, not only a color. */
  status?: Status;
}

/** A round hole where the sign is, so it fits on any background. */
const hole = "mask-[radial-gradient(22%_22%_at_85%_85%,transparent_96%,black)]";

export function Avatar({ name, src, status, size, className, ...props }: AvatarProps) {
  const picture = (
    <BaseAvatar.Root data-slot="avatar" className={cn(avatarVariants({ size }), status && hole, className)} {...props}>
      {src && <BaseAvatar.Image src={src} alt={name} className="size-full object-cover" />}
      <BaseAvatar.Fallback>
        <span aria-hidden="true">{initials(name)}</span>
        <span className="sr-only">{name}</span>
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
  if (!status) return picture;
  return (
    <span className="relative inline-flex shrink-0">
      {picture}
      <StatusDot status={status} hideLabel className="absolute top-[69%] left-[69%] size-[32%] [&>svg]:size-full" />
    </span>
  );
}
