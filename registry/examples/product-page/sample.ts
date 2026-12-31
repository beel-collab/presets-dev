import type { Photo } from "@/components/presets/photo-viewer";
import type { ShopDelivery, ShopProduct } from "@/components/presets/product-page-shop";
import { photos } from "./photos";

// Sample content: a small shop with things for the home. Prices are in cents, with tax.
type Picture = [photo: keyof typeof photos, alt: string, caption: string];

const toPhoto = ([photo, alt, caption]: Picture): Photo => ({ alt, caption, width: 1200, height: 1500, src: photos[photo](1200, 1500), preview: photos[photo](480, 600) });

interface Entry extends Omit<ShopProduct, "colors" | "sizes" | "stock"> {
  colors: [name: string, dot: string, family: string, ...pictures: Picture[]][];
  sizes?: string[];
  /** For each color, how many of each size. */
  left: number[][];
}

function make({ colors, sizes = ["One size"], left, ...product }: Entry): ShopProduct {
  const ids = colors.map(([name]) => name.toLowerCase());
  return {
    ...product,
    sizes,
    colors: colors.map(([name, dot, family, ...pictures], index) => ({ id: ids[index], name, dot, family, photos: pictures.map(toPhoto) })),
    stock: Object.fromEntries(ids.map((id, row) => [id, Object.fromEntries(sizes.map((size, column) => [size, left[row][column]]))])),
  };
}

const stoneware = ["Stoneware, fired at 1,220 degrees", "Goes in the dishwasher. By hand it stays matt for longer", "Each one is a little different"];
const wood = ["Solid wood from managed forests, with oil", "Wipe it with a damp cloth", "New oil once a year keeps it from drying out"];
const metal = ["Steel, with a coat of matt paint", "Takes an E14 bulb, up to 40 watts", "The cord is 1.8 meters long"];

const entries: Entry[] = [
  {
    id: "ring-vase", name: "Ring vase", kind: "Vases",
    about: "A vase you can look through. The ring holds enough water for a week, and the narrow neck keeps two or three stems upright.",
    price: 8900, rating: 4.7, reviews: 128, added: "2026-10-04",
    colors: [
      ["Sand", "#c4b094", "Beige",
        ["ringSand", "A round sand colored vase with a hole in the middle, in front of a beige wall.", "Ring vase in sand"],
        ["ringSandHole", "The hole in the middle of the vase from close by.", "The clay is matt and a little rough"],
        ["ringSandNeck", "The short neck of the vase from close by.", "The neck is 3 cm wide"],
        ["ringSandFoot", "The flat foot of the vase from close by.", "The flat foot stands safely"],
      ],
      ["White", "#ece8e2", "White",
        ["ringWhite", "The white vase with dried grass, on a book on a black cabinet.", "Ring vase in white"],
        ["ringWhiteShelf", "The white vase with fine dried flowers, on a shelf in soft light.", "On the shelf"],
        ["ringWhiteClose", "The white vase from close by, with small dark dots in the clay, eucalyptus and a dried palm leaf.", "Small dots from the iron in the clay"],
      ],
    ],
    sizes: ["Small", "Medium", "Large"], sizeNotes: { Small: "20 cm high", Medium: "28 cm high", Large: "36 cm high" }, left: [[9, 2, 0], [6, 11, 4]], material: stoneware,
  },
  {
    id: "egg-lamp", name: "Egg lamp", kind: "Lamps", about: "Warm light from an egg of milk glass. Turn it in its cup to point it at the wall or at your book.", price: 12900, rating: 4.8, reviews: 214, added: "2026-12-09",
    colors: [["Black", "#26272b", "Black", ["eggLamp", "A lamp with a glowing egg of glass on a black foot, on a white desk.", "Egg lamp in black"]]],
    left: [[14]], material: metal,
  },
  {
    id: "speckled-cup", name: "Speckled cup", kind: "Cups and bowls", about: "Holds a double espresso and keeps it warm. No handle, so it stacks.", price: 1800, rating: 4.9, reviews: 402, added: "2026-05-20",
    colors: [
      ["Sand", "#b7a78c", "Beige", ["cupSand", "A sand colored cup with dark dots on a white block.", "Speckled cup in sand"], ["cupSandRow", "The same cup, with two more behind it.", "Looks good in a row"]],
      ["Chalk", "#e6e8e8", "White", ["cupChalk", "A chalk white cup with brown dots on a white block.", "Speckled cup in chalk"]],
    ],
    left: [[31], [18]], material: stoneware,
  },
  {
    id: "spindle-chair", name: "Spindle chair", kind: "Furniture", about: "Five thin spindles that give a little when you lean back. For the kitchen, and light enough to carry with one hand.", price: 21800, rating: 4.6, reviews: 87, added: "2026-12-02",
    colors: [["Honey", "#d39a2c", "Yellow", ["spindleChair", "A honey yellow wooden chair in a room with light green walls.", "Spindle chair in honey"]]],
    left: [[7]], material: wood,
  },
  {
    id: "kiln-tumbler", name: "Kiln tumbler", kind: "Cups and bowls", about: "The glaze runs by itself in the kiln, so no two are the same. Holds 300 ml.", price: 1960, was: 2800, rating: 4.4, reviews: 65, added: "2026-08-15",
    colors: [
      ["Moss", "#50705a", "Green", ["tumblerMoss", "A tall moss green tumbler with brown dots on a wooden table.", "Kiln tumbler in moss"]],
      ["Rust", "#b5613a", "Red", ["tumblerRust", "A tall tumbler that turns from mauve at the top to rust at the bottom.", "Kiln tumbler in rust"]],
    ],
    left: [[12], [3]], material: stoneware,
  },
  {
    id: "oak-clock", name: "Oak wall clock", kind: "Decoration", about: "One piece of oak and no ticking. Runs for two years on one battery.", price: 6900, rating: 4.7, reviews: 340, added: "2026-10-30",
    colors: [["Oak", "#c79a5b", "Brown", ["clock", "A round clock of light wood on a wall in the evening sun.", "Oak wall clock"]]],
    left: [[22]], material: wood,
  },
  {
    id: "fringe-throw", name: "Fringe throw", kind: "Textiles", about: "Thick wool with long fringes. Large enough for two people and a cat.", price: 11900, rating: 4.8, reviews: 72, added: "2026-11-18",
    colors: [["Oat", "#c9b594", "Beige", ["throw", "A folded wool throw with long fringes on top of a pile of others.", "Fringe throw in oat"]]],
    left: [[9]], material: ["100% wool from Norway", "Air it outside, or wash it by hand in cold water", "Dry it flat"],
  },
  {
    id: "seagrass-basket", name: "Seagrass basket", kind: "Decoration", about: "For a plant, wood for the fire or everything on the stairs. The handles carry 12 kilos. 30 or 40 cm wide.", price: 3600, rating: 4.3, reviews: 51, added: "2026-06-08",
    colors: [["Natural", "#a88866", "Brown", ["basket", "A woven basket with a large green plant on white stairs.", "Seagrass basket"]]],
    sizes: ["Small", "Medium"], left: [[16, 5]], material: ["Seagrass, woven by hand", "Dust it, and keep it dry", "Put a plate under your plant"],
  },
  {
    id: "folding-lamp", name: "Folding desk lamp", kind: "Lamps", about: "Stays where you put it. Two springs hold the arm, and it reaches 80 cm across the desk.", price: 15900, rating: 4.7, reviews: 96, added: "2026-09-12",
    colors: [["White", "#f1f1ee", "White", ["deskLamp", "A desk lamp with a white shade and a long black arm with two joints.", "Folding desk lamp"]]],
    left: [[0]], material: metal,
  },
  {
    id: "berry-bowl", name: "Berry bowl", kind: "Cups and bowls", about: "The size for breakfast. The green glaze runs over the edge a little differently on each one.", price: 2400, rating: 4.6, reviews: 104, added: "2026-07-01",
    colors: [["Fern", "#6e8f7c", "Green", ["bowl", "A bowl with a green edge full of raspberries on an old wooden table.", "Berry bowl in fern"]]],
    left: [[40]], material: stoneware,
  },
  {
    id: "pleated-cushion", name: "Pleated cushion", kind: "Textiles", about: "Round, with 32 pleats and a button in the middle. Filled with wool.", price: 4480, was: 6400, rating: 4.5, reviews: 58, added: "2026-11-25",
    colors: [["Rose", "#c9aca5", "Pink", ["cushion", "A round rose colored cushion on a chair of light rattan.", "Pleated cushion in rose"]]],
    left: [[8]], material: ["Linen and cotton, filled with wool", "Take the cover off and wash it at 30 degrees", "Dry it on the line"],
  },
  {
    id: "handle-candle", name: "Candle holder with a handle", kind: "Decoration", about: "Carry the light to the next room. The plate catches the wax.", price: 2900, rating: 4.4, reviews: 46, added: "2026-08-02",
    colors: [["Fog", "#9fa3a8", "Gray", ["candle", "A tall gray candle in a low holder with a round handle.", "Candle holder in fog"]]],
    left: [[13]], material: stoneware,
  },
  {
    id: "pebble-vase", name: "Pebble vase", kind: "Vases", about: "Small enough for the window. Good for one flower from the side of the road.", price: 3400, rating: 4.7, reviews: 39, added: "2026-09-28",
    colors: [["Stone", "#b5aca2", "Gray", ["pebbleVase", "A small vase with a round belly and a thin neck on a stone shelf.", "Pebble vase in stone"]]],
    left: [[19]], material: stoneware,
  },
  {
    id: "dining-chair", name: "Dining chair", kind: "Furniture", about: "A straight chair for long dinners, with a seat you can take off and wash.", price: 24500, rating: 4.5, reviews: 133, added: "2026-08-30",
    colors: [["Walnut", "#6b4630", "Brown", ["diningChair", "A dark wooden chair with a light seat on a wooden floor.", "Dining chair in walnut"]]],
    left: [[4]], material: wood,
  },
  {
    id: "terracotta-pot", name: "Terracotta pot", kind: "Decoration", about: "Lets the roots breathe, and gets nicer when it is old. With a hole and a plate. 12, 16 or 22 cm wide.", price: 1400, rating: 4.8, reviews: 511, added: "2026-03-11",
    colors: [["Clay", "#b5602f", "Red", ["pots", "Three clay pots in a row in the evening sun.", "Terracotta pots"]]],
    sizes: ["Small", "Medium", "Large"], left: [[60, 44, 0]], material: ["Clay from Italy, without glaze", "Water leaves white marks. They belong there", "Bring it inside before it freezes"],
  },
  {
    id: "fluted-lamp", name: "Fluted table lamp", kind: "Lamps", about: "A shade like a mushroom, on a thin brass foot. The light goes down, not into your eyes.", price: 14900, rating: 4.6, reviews: 27, added: "2026-11-02",
    colors: [["White", "#efe8e4", "White", ["flutedLamp", "A table lamp with a white fluted shade on a dark wooden night table.", "Fluted table lamp"]]],
    left: [[6]], material: metal,
  },
  {
    id: "bud-vase", name: "Bud vase", kind: "Vases", about: "Fine ribs all around, as if it were folded from paper.", price: 2600, rating: 4.2, reviews: 93, added: "2026-04-16",
    colors: [["White", "#f0eef0", "White", ["budVase", "A small white vase with fine ribs and a green branch on a white table.", "Bud vase"]]],
    left: [[25]], material: stoneware,
  },
  {
    id: "step-stool", name: "Step stool", kind: "Furniture", about: "Two steps up to the top shelf. The rest of the time it is a table for flowers.", price: 7900, rating: 4.9, reviews: 61, added: "2026-10-19",
    colors: [["Black", "#1f2023", "Black", ["stool", "A black wooden step stool with a white jug of lilac on top.", "Step stool in black"]]],
    left: [[10]], material: wood,
  },
];

export const shop: ShopProduct[] = entries.map(make);

export const delivery: ShopDelivery = {
  days: "December 30 to January 2",
  price: "$5.90",
  pickUp: "Pick it up in the shop from December 27, for free.",
  returnTitle: "Free to send back",
  returnDays: "Within 30 days",
  returns: "Send it back within 30 days, for free. You get your money within 3 days after it arrives.",
};
