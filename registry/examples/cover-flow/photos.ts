// The address of a photo in the size it is needed. Use your own pictures in your app.
const cut = (name: string) => (width: number, height: number) => `/photos/${name}-${width}x${height}.webp`;

export const photos = {
  lake: cut("lake"),
  dune: cut("dune"),
  forest: cut("forest"),
  aurora: cut("aurora"),
  waterfall: cut("waterfall"),
  coast: cut("coast"),
  autumn: cut("autumn"),
};
