import { PhotoViewer, PhotoViewerTrigger } from "@/components/presets/photo-viewer";
import { pictures } from "./pictures";

export default function PhotoViewerOne() {
  return (
    <article className="w-full max-w-md text-sm">
      <h3 className="text-xl font-semibold tracking-tight">Dark mode is here</h3>
      <p className="mt-2 text-pretty text-muted-foreground">Your workspace now follows the setting of your computer. To choose it yourself, open Settings and then Look.</p>
      <PhotoViewer photos={[pictures[1]]} label="Dark mode is here">
        <PhotoViewerTrigger className="mt-4 aspect-3/2 w-full rounded-xl" />
      </PhotoViewer>
      <p className="mt-2 text-xs text-muted-foreground">The wallpaper that comes with it. Press to see it whole.</p>
    </article>
  );
}
