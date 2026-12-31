import { ImageZoom } from "@/components/presets/image-zoom";
import { header } from "./photos";

export default function ImageZoomPicture() {
  return (
    <figure className="w-full max-w-xl text-sm">
      <ImageZoom src={header(1152, 768)} zoomSrc={header(2400, 1600)} zoom={3.5} label="Check the picture up close" alt="A turquoise lake between dark trees and steep mountains" className="aspect-3/2" />
      <figcaption className="mt-2 text-muted-foreground">The new header picture. Move over it to check that it is sharp.</figcaption>
    </figure>
  );
}
