// The people in the photos have nothing to do with the names here. Use pictures of your own team in your app.
const cut = (name: string) => (width: number, height: number) => `/photos/${name}-${width}x${height}.webp`;

export const photos = {
  lena: cut("lena"),
  owen: cut("owen"),
  paige: cut("paige"),
  sam: cut("sam"),
  mira: cut("mira"),
};
