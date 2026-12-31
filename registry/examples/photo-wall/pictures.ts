import type { WallPhoto } from "@/components/presets/photo-wall";

function photo(name: string, width: number, height: number, caption: string, alt: string): WallPhoto {
  const src = (size: number) => `/photos/${name}-${size}x${Math.round((size * height) / width)}.webp`;
  return { src: src(1600), preview: src(640), width: 1600, height: Math.round((1600 * height) / width), alt, caption };
}

export const pictures = [
  photo("fjord", 5400, 3600, "Orange valley", "A wide lake under dark mountains, with orange trees along the shore"),
  photo("aurora", 3400, 4500, "Northern lights", "Green northern lights over snowy mountains and still water"),
  photo("waterfall", 4200, 3000, "Hidden falls", "A tall waterfall that drops into a green valley"),
  photo("lake", 3600, 4800, "Mountain lake", "A turquoise lake between dark trees and steep mountains"),
  photo("dune", 4000, 2600, "Red dunes", "Red sand dunes under a clear evening sky"),
  photo("mirror", 5400, 3600, "Still water", "Mountains with the first snow, upside down in a still lake"),
  photo("forest", 4000, 3000, "Forest morning", "Sunlight that falls through mist between tall trees"),
  photo("path", 3815, 4769, "Autumn path", "A path through a forest with orange leaves"),
  photo("coast", 4200, 2800, "Green coast", "Steep green cliffs beside a beach and a turquoise sea"),
  photo("autumn", 3600, 3600, "Leaf season", "A path under trees with orange leaves"),
];
