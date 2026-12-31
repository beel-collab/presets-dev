import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface FileInfo {
  name: string;
  /** In bytes. */
  size?: number;
  /** The address of a small picture of the file. */
  preview?: string;
  /** Where the file opens. */
  href?: string;
}

function writeSize(bytes: number, locale: string) {
  const [amount, unit] = bytes < 1_000_000 ? [Math.max(bytes / 1_000, 1), "kilobyte"] : [bytes / 1_000_000, "megabyte"];
  return new Intl.NumberFormat(locale, { style: "unit", unit, maximumFractionDigits: amount < 10 ? 1 : 0 }).format(amount);
}

export interface FileChipProps extends Omit<ComponentProps<"div">, "children"> {
  file: FileInfo;
  locale?: string;
  /** A button on top, such as remove. */
  children?: ReactNode;
}

/** The color of each kind of file. Any other kind is gray. */
const tints: Record<string, string> = {
  PDF: "bg-red-soft text-red-ink",
  DOC: "bg-blue-soft text-blue-ink",
  DOCX: "bg-blue-soft text-blue-ink",
  MD: "bg-blue-soft text-blue-ink",
  XLS: "bg-green-soft text-green-ink",
  XLSX: "bg-green-soft text-green-ink",
  CSV: "bg-green-soft text-green-ink",
  PPTX: "bg-orange-soft text-orange-ink",
  ZIP: "bg-yellow-soft text-yellow-ink",
  PNG: "bg-purple-soft text-purple-ink",
  JPG: "bg-purple-soft text-purple-ink",
  MP4: "bg-pink-soft text-pink-ink",
};

/** A picture as a square, any other file as a small card with its kind, name and size. */
export function FileChip({ file, locale = "en-US", className, children, ...props }: FileChipProps) {
  const { name, size, preview, href } = file;
  const kind = name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "FILE";
  const content = preview ? (
    <img src={preview} alt={name} className="size-full object-cover" />
  ) : (
    <>
      <span aria-hidden="true" className={cn("ms-2.5 grid size-11 shrink-0 place-items-center rounded-md text-xs font-semibold", tints[kind] ?? "bg-secondary text-muted-foreground")}>
        {kind}
      </span>
      <span className={cn("min-w-0 flex-1 text-sm leading-5", children ? "pe-9" : "pe-4")}>
        <span className="block truncate font-medium" title={name}>
          {name}
        </span>
        {size !== undefined && <span className="block text-xs text-muted-foreground tabular-nums">{writeSize(size, locale)}</span>}
      </span>
    </>
  );
  const box = cn("flex h-full items-center gap-3 overflow-hidden rounded-[inherit] border bg-card text-start text-card-foreground", preview && "border-foreground/10");

  return (
    <div data-slot="file-chip" className={cn("relative h-16 rounded-xl", preview ? "w-16" : "w-56 max-w-full", className)} {...props}>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" className={cn(box, "outline-ring transition-colors hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2")}>
          {content}
        </a>
      ) : (
        <div className={box}>{content}</div>
      )}
      {children}
    </div>
  );
}
