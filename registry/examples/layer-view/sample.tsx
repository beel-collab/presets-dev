import type { ViewLayer } from "@/components/presets/layer-view";
import { photos } from "@/registry/examples/cover-flow/photos";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const talks = [
  { time: "9:20", name: "Opening talk", about: "Hall A, 40 minutes", photo: photos.coast },
  { time: "11:30", name: "Agents that ask first", about: "Room 4, Paige Nash", photo: photos.waterfall },
  { time: "15:00", name: "Build one yourself", about: "Room 2, bring a laptop", photo: photos.autumn },
];
const tabs = ["M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z", "M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6zM9 4v14M15 6v14", "M12 20s-7.5-4.5-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.8-3.8 3.7-5.5 7.5-5.5s6.7 1.7 7.5 5.5"];

// A sample of an app for a conference. The app and the talks are made up. The first layer is on top.
export const eventScreen: ViewLayer[] = [
  {
    title: "What is new",
    text: "One message at a time, and only when the plan changes.",
    picture: (
      <div className="absolute inset-x-3 top-[12.6rem] flex items-center gap-3 rounded-2xl bg-popover p-3 text-popover-foreground shadow-xl ring-1 ring-foreground/12">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-soft text-blue-ink">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 7.5V12l3 2M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17z" />
          </svg>
        </span>
        <span className="min-w-0 flex-1 text-sm leading-tight">
          <span className="block font-semibold">First talk at 9:20</span>
          <span className="block text-xs text-muted-foreground">20 minutes later</span>
        </span>
        <span className="text-xs text-muted-foreground">now</span>
      </div>
    ),
  },
  {
    title: "The buttons",
    text: "All within reach of one thumb.",
    picture: (
      <>
        <div className="absolute inset-x-5 top-[17.4rem] flex justify-between text-sm font-medium">
          {days.map((day, index) => (
            <span key={day} className={`grid h-9 w-11 place-items-center rounded-full ${index === 1 ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
              {day}
            </span>
          ))}
        </div>
        <div className="absolute inset-x-5 bottom-5 flex h-12 items-center justify-around rounded-full bg-secondary px-2 text-muted-foreground">
          {tabs.map((path, index) => (
            <svg key={path} viewBox="0 0 24 24" className={index === 0 ? "size-6 text-primary" : "size-6"} fill="none" stroke="currentColor" strokeWidth={index === 0 ? 2.25 : 1.75} strokeLinecap="round" strokeLinejoin="round">
              <path d={path} />
            </svg>
          ))}
        </div>
      </>
    ),
  },
  {
    title: "The plan",
    text: "Today first, with what is next at the top.",
    picture: (
      <>
        <div className="absolute inset-x-5 top-12">
          <span className="block text-xs text-muted-foreground">March 15 to 19</span>
          <span className="block text-2xl leading-tight font-semibold tracking-tight">Presets Build 2027</span>
        </div>
        <div className="absolute inset-x-5 top-[20.6rem] divide-y">
          {talks.map(({ time, name, about, photo }) => (
            <div key={name} className="flex h-14 items-center gap-3">
              <img src={photo(96, 96)} alt="" className="size-10 rounded-xl object-cover" />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-sm font-semibold">{name}</span>
                <span className="block text-xs text-muted-foreground">{about}</span>
              </span>
              <span className="text-xs font-medium tabular-nums">{time}</span>
            </div>
          ))}
        </div>
      </>
    ),
  },
  {
    title: "The photo",
    text: "One calm picture, before any words.",
    picture: <img src={photos.lake(544, 344)} alt="" className="absolute inset-x-5 top-[6.4rem] h-[9.5rem] w-[calc(100%-2.5rem)] rounded-2xl object-cover" />,
  },
  {
    title: "The phone",
    text: "The same screen on every phone, light and dark.",
    picture: (
      <div className="size-full rounded-[2.9rem] border-[0.55rem] border-neutral-900 bg-card text-card-foreground shadow-2xl ring-1 ring-foreground/45">
        <div className="flex h-9 items-center justify-between px-5 text-xs font-semibold">
          9:02
          <span className="h-5 w-18 rounded-full bg-neutral-900" />
          <svg viewBox="0 0 26 12" className="h-3 w-6.5" fill="none" stroke="currentColor">
            <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" opacity="0.5" />
            <rect x="2.5" y="2.5" width="14" height="7" rx="1.5" fill="currentColor" stroke="none" />
            <path d="M24 4v4" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          </svg>
        </div>
      </div>
    ),
  },
];
