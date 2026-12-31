"use client";

import { MeetingFinder, readWish } from "@/components/presets/meeting-finder";
import { ask, from, people, title } from "./sample";

// Reads usual English words in the browser. For all other ones, send the text to your AI here, and ask it for a MeetingWish.
async function read(text: string) {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return readWish(text, people);
}

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 900));

export default function MeetingFinderBasic() {
  // --header-height is the height of the header that stays at the top of this page.
  return <MeetingFinder title={title} people={people} from={from} onAsk={read} defaultAsk={ask} defaultWish={readWish(ask, people)} onBook={save} onCancel={save} className="[--header-height:4rem]" />;
}
