import type { GeneratedPicture, GeneratePictures, PictureRound, PictureShape } from "@/components/presets/image-generation-rounds";

// These are photos that play the part of generated pictures. Your model gives you real ones.
const picture = (id: string, alt: string) => {
  const at = (width: number, height: number) => `/photos/${id}-${width}x${height}.webp`;
  return (shape: PictureShape = "wide"): GeneratedPicture & { rough: string } => {
    const [width, height] = { wide: [1500, 1000], square: [1200, 1200], tall: [1050, 1400] }[shape];
    return { id: `${id}-${shape}`, alt, url: at(width, height), small: at(224, 224), rough: at(width / 25, height / 25) };
  };
};
const photos = {
  lake: picture("lake", "A still mountain lake"),
  dune: picture("dune", "Sand dunes at sunset"),
  forest: picture("forest", "Tall trees in morning fog"),
  aurora: picture("aurora", "Green northern lights over snowy mountains"),
  waterfall: picture("waterfall", "A waterfall in a green valley"),
  coast: picture("coast", "Steep cliffs by the sea"),
  autumn: picture("autumn", "A path through a yellow forest"),
};
const headers = [photos.lake, photos.coast, photos.dune, photos.forest];
const green = [photos.waterfall, photos.autumn, photos.forest, photos.lake];

export const firstRound: PictureRound = { prompt: "A quiet landscape for the top of our launch page, with room for a title", pictures: headers.map((make) => make()) };

/** Stands in for your server. It knows wide landscapes, forests, and a sky at night. */
export const generate: GeneratePictures = async function* ({ prompt, shape, count, from, signal }) {
  const known = from ? [photos.aurora] : /green|forest|blog/i.test(prompt) ? green : headers;
  const found = Array.from({ length: count }, (_, index) => known[index % known.length](shape));
  const steps = 8;
  // They do not all get ready at the same moment.
  for (let tick = 1; tick <= steps + count - 1; tick++) {
    await wait(260, signal);
    for (const [index, { rough, ...picture }] of found.entries()) {
      const progress = (tick - index) / steps;
      if (progress === 1) yield { type: "picture", index, picture };
      else if (progress > 0 && progress < 1) yield { type: "progress", index, progress, preview: progress > 0.2 ? rough : undefined };
    }
  }
};

export function wait(time: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

export const changedRound: PictureRound = { prompt: "The same at night, with northern lights", from: firstRound.pictures[0], pictures: [photos.aurora()] };
