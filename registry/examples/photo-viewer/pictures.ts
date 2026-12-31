import type { Photo } from "@/components/presets/photo-viewer";

function photo(name: string, [width, height]: [number, number], alt: string, caption: string): Photo {
  return {
    alt,
    caption,
    width,
    height,
    src: `/photos/${name}-${width}x${height}.webp`,
    preview: `/photos/${name}-${width / 2}x${Math.round(height / 2)}.webp`,
  };
}

export const pictures: Photo[] = [
  photo("mirror", [1500, 1000], "Mountains with the first snow, upside down in a lake without a wave.", "Six in the morning, before the first talk. Nobody else, and no wind."),
  photo("aurora", [1000, 1500], "Green northern lights over snowy mountains and still water.", "Tuesday night. Sam woke everybody up for this one."),
  photo("path", [1200, 1500], "A path through a forest with orange leaves.", "The way to lunch. Most of the plan for the new editor was made here."),
  photo("forest", [1500, 1125], "Sunlight that falls through mist between tall trees.", "Behind the meeting room, before breakfast."),
  photo("fjord", [1800, 1200], "A wide lake under dark mountains, with orange trees along the shore.", "The whole lake from the ridge, on the last day."),
];
