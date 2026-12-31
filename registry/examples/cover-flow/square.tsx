import { CoverFlow } from "@/components/presets/cover-flow";
import { photos } from "./photos";

const sounds = [
  { title: "Waterfall", photo: photos.waterfall, alt: "A tall waterfall that drops into a green valley" },
  { title: "Forest morning", photo: photos.forest, alt: "Sunlight that falls through mist between tall trees" },
  { title: "Slow waves", photo: photos.coast, alt: "Steep green cliffs beside a beach and a turquoise sea" },
];

export default function CoverFlowSquare() {
  return (
    <CoverFlow
      label="Sounds to work to"
      defaultIndex={1}
      coverClassName="aspect-square rounded-full"
      items={sounds.map(({ title, photo, alt }) => ({ id: title, title, picture: <img src={photo(544, 544)} alt={alt} draggable={false} /> }))}
      className="max-w-2xl"
    />
  );
}
