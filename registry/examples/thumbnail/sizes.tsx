import { Thumbnail } from "@/components/presets/thumbnail";
import { photos } from "./photos";

const sizes = ["sm", "default", "lg", "xl"] as const;

export default function ThumbnailSizes() {
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-4">
        {sizes.map((size) => (
          <Thumbnail key={size} name="launch-video.mp4" src={photos.lake} alt="A turquoise lake between dark trees and steep mountains" size={size} duration="0:42" />
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        {sizes.map((size) => (
          <Thumbnail key={size} name="brief.docx" size={size} />
        ))}
      </div>
    </div>
  );
}
