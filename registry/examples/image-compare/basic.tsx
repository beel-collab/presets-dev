import { ImageCompare } from "@/components/presets/image-compare";
import { header } from "./photos";

const src = header(1536, 864);
const alt = "A turquoise lake between dark trees and steep mountains";

export default function ImageCompareBasic() {
  return (
    <figure className="w-full max-w-3xl">
      <ImageCompare
        label="The header picture before and after the light was corrected"
        beforeLabel="From the camera"
        afterLabel="Corrected"
        // The same file twice, so both sides fit exactly.
        before={<img src={src} alt={`${alt}, gray and dark`} className="brightness-[0.62] contrast-[0.85] saturate-[0.45] sepia-[0.25]" />}
        after={<img src={src} alt={`${alt}, in clear daylight`} />}
        className="aspect-4/3 sm:aspect-video"
      />
      <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm">
        <span className="font-medium">Header for the launch page</span>
        <span className="text-muted-foreground">Only the light and the colors were changed.</span>
      </figcaption>
    </figure>
  );
}
