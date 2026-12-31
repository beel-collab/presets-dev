// The address of a photo in the size it is needed, cut around the thing it shows. For your own shop, use the addresses of your own pictures.
const cut = (name: string) => (width: number, height: number) => `/photos/${name}-${width}x${height}.webp`;

export const photos = {
  ringSand: cut("ringSand"),
  // Three parts of the same picture from close by, so the vase keeps its color.
  ringSandNeck: cut("ringSandNeck"),
  ringSandHole: cut("ringSandHole"),
  ringSandFoot: cut("ringSandFoot"),
  ringWhite: cut("ringWhite"),
  ringWhiteShelf: cut("ringWhiteShelf"),
  ringWhiteClose: cut("ringWhiteClose"),
  cupSand: cut("cupSand"),
  cupSandRow: cut("cupSandRow"),
  cupChalk: cut("cupChalk"),
  tumblerMoss: cut("tumblerMoss"),
  tumblerRust: cut("tumblerRust"),
  deskLamp: cut("deskLamp"),
  eggLamp: cut("eggLamp"),
  flutedLamp: cut("flutedLamp"),
  spindleChair: cut("spindleChair"),
  diningChair: cut("diningChair"),
  clock: cut("clock"),
  basket: cut("basket"),
  throw: cut("throw"),
  cushion: cut("cushion"),
  candle: cut("candle"),
  bowl: cut("bowl"),
  pebbleVase: cut("pebbleVase"),
  budVase: cut("budVase"),
  pots: cut("pots"),
  stool: cut("stool"),
};
