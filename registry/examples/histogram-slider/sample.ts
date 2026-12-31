/** The price per night of 326 homes. Most are around $140, and a few cost a lot more. */
export const prices = Array.from({ length: 326 }, (_, index) => {
  const place = (index + 0.5) / 326;
  const spread = Math.log(place / (1 - place)) * 0.27 + Math.sin(index * 7.3) * 0.07;
  return Math.round(150 * Math.exp(spread));
});
