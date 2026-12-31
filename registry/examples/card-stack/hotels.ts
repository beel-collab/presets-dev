import { photos } from "@/registry/examples/cover-flow/photos";

export interface Hotel {
  id: string;
  name: string;
  place: string;
  price: number;
  about: string;
  photo: string;
  alt: string;
}

/** Sample hotels for a team that meets for a week. Each photo shows what is around the hotel. */
export const hotels: Hotel[] = [
  {
    id: "lake",
    name: "Lakeside",
    place: "Canada, 90 min by bus",
    price: 96,
    about: "24 rooms, two meeting rooms",
    photo: photos.lake(768, 640),
    alt: "A turquoise lake between dark trees and steep mountains",
  },
  {
    id: "forest",
    name: "Forest Campus",
    place: "Germany, 1 hour by train",
    price: 118,
    about: "40 rooms, one big hall",
    photo: photos.forest(768, 640),
    alt: "Sunlight that falls through mist between tall trees",
  },
  {
    id: "aurora",
    name: "Hotel Nord",
    place: "Norway, 20 min by bus",
    price: 164,
    about: "32 rooms, very fast Wi-Fi",
    photo: photos.aurora(768, 640),
    alt: "Green northern lights over snowy mountains and still water",
  },
  {
    id: "coast",
    name: "Cliff Hotel",
    place: "Portugal, 30 min by bus",
    price: 88,
    about: "28 rooms, desks with a view",
    photo: photos.coast(768, 640),
    alt: "Steep green cliffs beside a beach and a turquoise sea",
  },
  {
    id: "dune",
    name: "Desert Rooms",
    place: "Morocco, 2 hours by bus",
    price: 210,
    about: "18 rooms, talks under the stars",
    photo: photos.dune(768, 640),
    alt: "Red sand dunes under a clear evening sky",
  },
];
