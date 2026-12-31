import { ContactOffices, type Office } from "@/components/presets/contact-offices";
import { photos } from "@/registry/examples/cover-flow/photos";

const offices: Office[] = [
  {
    city: "Oslo",
    address: ["Sample Street 12", "0150 Oslo, Norway"],
    timeZone: "Europe/Oslo",
    phone: "+47 21 55 50 10",
    map: "https://www.openstreetmap.org/search?query=Oslo",
    picture: <img src={photos.lake(720, 480)} alt="A turquoise lake between dark trees and steep mountains" />,
  },
  {
    city: "Lisbon",
    address: ["Sample Square 4", "1100 Lisbon, Portugal"],
    timeZone: "Europe/Lisbon",
    phone: "+351 21 555 0140",
    map: "https://www.openstreetmap.org/search?query=Lisbon",
    picture: <img src={photos.coast(720, 480)} alt="Steep green cliffs beside a beach and a turquoise sea" />,
  },
  {
    city: "Vancouver",
    address: ["500 Sample Avenue", "Vancouver, BC, Canada"],
    timeZone: "America/Vancouver",
    phone: "+1 604 555 0172",
    map: "https://www.openstreetmap.org/search?query=Vancouver",
    picture: <img src={photos.forest(720, 480)} alt="Sunlight that falls through mist between tall trees" />,
  },
];

export default function ContactWithOffices() {
  return <ContactOffices title="Come by, or call" text="Three offices, so somebody is awake most of the day." offices={offices} />;
}
