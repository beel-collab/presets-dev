import { Carousel } from "@/components/presets/carousel";
import { photos } from "./photos";

const launches = [
  { name: "Agents that review code", about: "They read every pull request", date: "March 8", photo: photos.lake, alt: "A turquoise lake between dark trees and steep mountains" },
  { name: "Builds in 40 seconds", about: "Three times faster than before", date: "March 9", photo: photos.dune, alt: "Red sand dunes under a clear evening sky" },
  { name: "Shared drafts", about: "Comment before anything is live", date: "March 10", photo: photos.forest, alt: "Sunlight that falls through mist between tall trees" },
  { name: "One search for all", about: "Projects, files and people", date: "March 11", photo: photos.coast, alt: "Steep green cliffs beside a beach and a turquoise sea" },
  { name: "A new dark mode", about: "Easy on the eyes at night", date: "March 12", photo: photos.aurora, alt: "Green northern lights over snowy mountains and still water" },
  { name: "Your questions", about: "One hour, live with the team", date: "March 15", photo: photos.autumn, alt: "A path under trees with orange leaves" },
];

export default function CarouselBasic() {
  return (
    <div className="w-full max-w-3xl">
      <h3 className="mb-4 text-xl font-semibold tracking-tight">Launch week, day by day</h3>
      <Carousel label="Launch week, day by day" slideClassName="w-4/5" className="max-sm:rounded-t-2xl sm:rounded-3xl">
        {launches.map(({ name, about, date, photo, alt }) => (
          <a
            key={name}
            href={`#${name.toLowerCase().replaceAll(" ", "-")}`}
            className="group relative block rounded-2xl -outline-offset-4 outline-ring focus-visible:outline-2 sm:overflow-hidden sm:rounded-3xl sm:bg-muted"
          >
            <img src={photo(1240, 860)} alt={alt} draggable={false} className="aspect-4/3 w-full rounded-2xl bg-muted object-cover transition-transform duration-500 ease-out group-hover:scale-102 motion-reduce:transition-none sm:aspect-[1.44] sm:rounded-none" />
            {/* On a phone it stands under the photo, and else on it. Only the photo at the start has it, so no words are cut at the side. */}
            <span className="mt-2.5 grid grid-cols-[1fr_auto] items-baseline gap-x-3 text-sm opacity-0 transition-opacity group-focus-visible:opacity-100 in-data-current:opacity-100 duration-300 motion-reduce:transition-none sm:absolute sm:inset-x-4 sm:bottom-4 sm:mt-0 sm:rounded-2xl sm:bg-popover sm:px-4 sm:py-3 sm:text-popover-foreground sm:shadow-(--shadow-popup)">
              <span className="text-base font-semibold">{name}</span>
              <span className="text-muted-foreground max-sm:col-span-2 sm:col-start-1 sm:row-start-2">{about}</span>
              <span className="text-muted-foreground tabular-nums max-sm:col-start-2 max-sm:row-start-1 sm:col-start-2 sm:row-start-2">{date}</span>
            </span>
          </a>
        ))}
      </Carousel>
    </div>
  );
}
