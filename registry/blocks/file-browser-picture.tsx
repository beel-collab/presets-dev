import type { ReactNode } from "react";
import { type BrowserFile, splitName } from "@/components/presets/file-browser-state";
import { cn } from "@/lib/utils";

type Kind = "text" | "table" | "slides" | "picture" | "sound" | "film" | "pack" | "other";

const kinds: Record<string, Kind> = {
  ...Object.fromEntries(["pdf", "doc", "docx", "md", "txt", "pages"].map((end) => [end, "text"])),
  ...Object.fromEntries(["xls", "xlsx", "csv", "numbers"].map((end) => [end, "table"])),
  ...Object.fromEntries(["ppt", "pptx", "key"].map((end) => [end, "slides"])),
  ...Object.fromEntries(["jpg", "jpeg", "png", "gif", "webp", "avif", "svg", "heic"].map((end) => [end, "picture"])),
  ...Object.fromEntries(["mp3", "wav", "m4a", "flac"].map((end) => [end, "sound"])),
  ...Object.fromEntries(["mp4", "mov", "webm"].map((end) => [end, "film"])),
  ...Object.fromEntries(["zip", "gz", "rar"].map((end) => [end, "pack"])),
};

/** The words for people who cannot see the picture, and the color of the small sign on it. */
const looks: Record<Kind, { name: string; back: string; ink: string; strong: string }> = {
  text: { name: "Document", back: "fill-blue-soft", ink: "fill-blue-ink", strong: "fill-info" },
  table: { name: "Table", back: "fill-green-soft", ink: "fill-green-ink", strong: "fill-chart-4" },
  slides: { name: "Slides", back: "fill-orange-soft", ink: "fill-orange-ink", strong: "fill-chart-2" },
  picture: { name: "Picture", back: "fill-purple-soft", ink: "fill-purple-ink", strong: "fill-chart-3" },
  sound: { name: "Sound", back: "fill-pink-soft", ink: "fill-pink-ink", strong: "fill-chart-5" },
  film: { name: "Film", back: "fill-pink-soft", ink: "fill-pink-ink", strong: "fill-chart-5" },
  pack: { name: "Packed files", back: "fill-yellow-soft", ink: "fill-yellow-ink", strong: "fill-warning" },
  other: { name: "File", back: "fill-secondary", ink: "fill-foreground", strong: "fill-muted-foreground" },
};

const endOf = (file: BrowserFile) => splitName(file)[1].slice(1).toLowerCase();
export const kindOf = (file: BrowserFile) => (file.isFolder ? "Folder" : looks[kinds[endOf(file)] ?? "other"].name);

const marks: Record<Kind, ReactNode> = {
  text: <path d="M33 27h20M33 35h30M33 43h30M33 51h14" />,
  table: <path d="M32 27h32v28H32zM32 36h32M32 45.5h32M43 27v28" />,
  slides: <path d="M34 52V41M43 52V33M52 52V38M61 52V29" strokeWidth="5" />,
  picture: <path d="m32 53 11-13 8 9 5-5 8 9zM57 31h.01" />,
  sound: <path d="M34 44v-6M40 48V34M46 52V30M52 47V35M58 50V32M64 44v-6" strokeWidth="3" />,
  film: <path d="M42 30v20l17-10z" />,
  pack: <path d="M48 12v5M48 21v5M48 30v5M44 40h8v10h-8z" strokeWidth="3" />,
  other: <path d="M33 35h30M33 43h18" />,
};

/** A folder with paper in it. It opens while something is held over it. */
function Folder({ inside, isOpen }: { inside: number; isOpen?: boolean }) {
  const move = "transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";
  return (
    <>
      <path d="M9 20a7 7 0 0 1 7-7h17a7 7 0 0 1 5 2l4 4a7 7 0 0 0 5 2h33a7 7 0 0 1 7 7v37a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7z" className="fill-primary" />
      <g className={cn("fill-background stroke-input dark:fill-secondary", move, isOpen && "-translate-y-1.5")}>
        {inside > 1 && <rect x="21" y="24" width="50" height="40" rx="3" transform="rotate(-3 46 44)" />}
        {inside > 0 && <rect x="19" y="28" width="58" height="38" rx="3" />}
      </g>
      <path
        d="M9 41a7 7 0 0 1 7-7h64a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7z"
        className={cn("origin-bottom fill-[color-mix(in_oklab,var(--primary)_64%,var(--card))] [transform-box:fill-box]", move, isOpen && "[transform:skewX(-14deg)_scaleY(0.8)]")}
      />
    </>
  );
}

export interface FilePictureProps {
  file: BrowserFile;
  /** How many things are in the folder. */
  inside?: number;
  isOpen?: boolean;
  /** Without the letters, which nobody could read. */
  small?: boolean;
  className?: string;
}

/** What a file looks like: a folder, a page with the sign of its kind, or the picture itself. */
export function FilePicture({ file, inside = 0, isOpen, small, className }: FilePictureProps) {
  const end = endOf(file);
  const kind = kinds[end] ?? "other";
  const { back, ink, strong } = looks[kind];
  const photo = cn("m-auto max-h-full max-w-full rounded-md object-cover shadow-xs ring-1 ring-foreground/10", small ? "aspect-square h-7 rounded-sm" : "aspect-4/3 h-[88%]");

  if (file.picture)
    return (
      <span data-picture="" className={cn("grid", className)}>
        {/* The address comes from the person who added it, so it stays a plain picture. */}
        <img src={file.picture} alt="" draggable={false} loading="lazy" className={photo} />
      </span>
    );
  return (
    <span data-picture="" className={cn("grid", className)}>
      <svg viewBox="0 0 96 80" className="size-full overflow-visible" fill="none" aria-hidden="true">
        {file.isFolder ? (
          <Folder inside={inside} isOpen={isOpen} />
        ) : (
          <>
            <path d="M22 11a5 5 0 0 1 5-5h29l18 18v45a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5z" className="fill-background stroke-input dark:fill-secondary dark:stroke-muted-foreground/60" strokeWidth={small ? 3 : 1.25} />
            <path d="M56 6v13a5 5 0 0 0 5 5h13z" className="fill-secondary stroke-input dark:fill-input dark:stroke-muted-foreground/60" strokeWidth={small ? 3 : 1.25} strokeLinejoin="round" />
            {small ? (
              <rect x="22" y="44" width="52" height="30" rx="5" className={strong} />
            ) : (
              <>
                <g className="stroke-input dark:stroke-muted-foreground/80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  {marks[kind]}
                </g>
                {end && (
                  <>
                    <rect x="14" y="54" width={end.length > 3 ? 40 : 34} height="19" rx="5" className={back} />
                    <text x={end.length > 3 ? 34 : 31} y="67.5" textAnchor="middle" className={cn("text-[11px] font-semibold", ink)}>
                      {end.slice(0, 4).toUpperCase()}
                    </text>
                  </>
                )}
              </>
            )}
          </>
        )}
      </svg>
    </span>
  );
}
