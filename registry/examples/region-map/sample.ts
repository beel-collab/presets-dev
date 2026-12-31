import type { Measure, Region } from "@/components/presets/region-map-layout";

// Sample content: where the teams are that deploy with us, how they rate us, and how fast support answers.
type Row = [code: string, name: string, ...(number | null)[]];
const toRegions = (rows: Row[]): Region[] => rows.map(([code, name, ...values]) => ({ code, name, values }));

// A map of equal tiles is a drawing made of short codes. Every code is a tile, and a dot is an empty place.
// For other regions, draw your own: districts of a city, states, sales areas or the floors of a building.
export const tiles = `
  IS .  .  .  NO SE FI
  .  .  .  .  .  .  EE
  IE GB .  .  DK .  LV
  .  .  .  NL DE PL LT
  .  .  BE LU CZ SK .
  .  .  FR CH AT HU RO
  PT ES .  IT SI HR BG
  .  .  .  .  .  GR .
`;

export const measures: Measure[] = [
  { name: "Customers", apart: "has {amount} more customers than" },
  { name: "Rating", max: 5, apart: "is rated {amount} better than", format: { minimumFractionDigits: 1, maximumFractionDigits: 1 } },
  { name: "First answer", apart: "waits {amount} longer than", format: { style: "unit", unit: "hour", unitDisplay: "short", minimumFractionDigits: 1, maximumFractionDigits: 1 } },
];

export const states = toRegions([
  ["CA", "California", 9840, 4.6, 1.4],
  ["NY", "New York", 6310, 4.4, 1.9],
  ["TX", "Texas", 5120, 4.7, 1.6],
  ["WA", "Washington", 3560, 4.8, 1.2],
  ["MA", "Massachusetts", 3040, 4.7, 1.5],
  ["IL", "Illinois", 2480, 4.3, 2.2],
  ["CO", "Colorado", 2210, 4.8, 1.3],
  ["FL", "Florida", 2070, 4.1, 2.7],
  ["GA", "Georgia", 1640, 4.4, 2.1],
  ["NJ", "New Jersey", 1510, 4.2, 2.4],
  ["VA", "Virginia", 1460, 4.5, 1.8],
  ["PA", "Pennsylvania", 1390, 4.3, 2.3],
  ["NC", "North Carolina", 1320, 4.6, 1.9],
  ["OR", "Oregon", 1180, 4.7, 1.5],
  ["MN", "Minnesota", 1040, 4.6, 2],
  ["OH", "Ohio", 980, 4.2, 2.8],
  ["AZ", "Arizona", 940, 4.4, 2.2],
  ["UT", "Utah", 910, 4.8, 1.4],
  ["MI", "Michigan", 860, 4.1, 2.9],
  ["MD", "Maryland", 790, 4.5, 1.9],
  ["DC", "Washington, D.C.", 720, 4.3, 1.7],
  ["WI", "Wisconsin", 610, 4.5, 2.5],
  ["TN", "Tennessee", 580, 4.3, 2.6],
  ["MO", "Missouri", 520, 4.2, 3],
  ["CT", "Connecticut", 490, 4.4, 2.1],
  ["IN", "Indiana", 440, 4, 3.2],
  ["NV", "Nevada", 390, 3.9, 3.4],
  ["SC", "South Carolina", 310, 4.2, 2.9],
  ["ID", "Idaho", 260, 4.6, 2.4],
  ["NH", "New Hampshire", 240, 4.7, 2],
  ["KY", "Kentucky", 210, 4.1, 3.5],
  ["NE", "Nebraska", 190, 4.5, 2.7],
  ["KS", "Kansas", 180, 4.3, 3.1],
  ["IA", "Iowa", 170, 4.4, 2.8],
  ["OK", "Oklahoma", 160, 4, 3.6],
  ["LA", "Louisiana", 150, 3.8, 3.9],
  ["AL", "Alabama", 140, 3.9, 3.7],
  ["RI", "Rhode Island", 130, 4.5, 2.2],
  ["NM", "New Mexico", 120, 4.2, 3.3],
  ["VT", "Vermont", 110, 4.8, 1.8],
  ["ME", "Maine", 95, 4.6, 2.6],
  ["DE", "Delaware", 90, 4.3, 2.3],
  ["HI", "Hawaii", 80, 4.1, 4.8],
  ["MT", "Montana", 70, 4.4, 3.4],
  ["AR", "Arkansas", 60, 3.9, 4],
  ["MS", "Mississippi", 45, 3.7, 4.3],
  ["WV", "West Virginia", 40, 3.8, 4.1],
  ["SD", "South Dakota", 35, 4.2, 3.8],
  ["AK", "Alaska", 30, 4, 5.6],
  ["ND", "North Dakota", 25, 4.1, 3.9],
  ["WY", "Wyoming", null, null, null],
]);

export const countries = toRegions([
  ["NL", "Netherlands", 8420, 4.8, 1.1],
  ["DE", "Germany", 7310, 4.6, 1.8],
  ["BE", "Belgium", 3180, 4.7, 1.4],
  ["FR", "France", 2960, 4.2, 2.6],
  ["GB", "United Kingdom", 2540, 3.7, 4.8],
  ["DK", "Denmark", 1480, 4.7, 2.3],
  ["SE", "Sweden", 1390, 4.5, 3.1],
  ["AT", "Austria", 1270, 4.6, 2.4],
  ["CH", "Switzerland", 1150, 4.1, 4.2],
  ["PL", "Poland", 1090, 4.3, 2.9],
  ["ES", "Spain", 980, 4, 3.8],
  ["IT", "Italy", 940, 3.9, 3.5],
  ["NO", "Norway", 760, 4.2, 5.2],
  ["FI", "Finland", 690, 4.4, 4.1],
  ["CZ", "Czechia", 540, 4.5, 2.7],
  ["IE", "Ireland", 470, 4, 4],
  ["PT", "Portugal", 410, 3.8, 4.4],
  ["LU", "Luxembourg", 320, 4.6, 1.6],
  ["HU", "Hungary", 280, 4.2, 3.3],
  ["GR", "Greece", 210, 3.6, 5.6],
  ["RO", "Romania", 190, 3.9, 4.6],
  ["SK", "Slovakia", 170, 4.4, 3],
  ["SI", "Slovenia", 130, 4.3, 3.2],
  ["HR", "Croatia", 120, 4.1, 3.9],
  ["EE", "Estonia", 110, 4.4, 4.3],
  ["LT", "Lithuania", 95, 4.2, 3.7],
  ["LV", "Latvia", 80, 4, 4.5],
  ["BG", "Bulgaria", 60, 3.7, 5.1],
  ["IS", "Iceland", null, null, null],
]);
