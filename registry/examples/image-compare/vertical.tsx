import { ImageCompare } from "@/components/presets/image-compare";
import { cover } from "./photos";

const src = cover(1152, 768);
const alt = "Steep green cliffs beside a beach and a turquoise sea";

export default function ImageCompareVertical() {
  return (
    <ImageCompare
      orientation="vertical"
      defaultValue={55}
      label="The cover without and with color"
      beforeLabel="Black and white"
      afterLabel="Color"
      before={<img src={src} alt={`${alt}, in black and white`} className="contrast-125 grayscale" />}
      after={<img src={src} alt={alt} />}
      className="aspect-3/2 max-w-xl"
    />
  );
}
