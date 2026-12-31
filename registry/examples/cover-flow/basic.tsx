"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { CoverFlow } from "@/components/presets/cover-flow";
import { photos } from "./photos";

const wallpapers = [
  { title: "Waterfall", about: "Fresh green for the morning", photo: photos.waterfall, alt: "A tall waterfall that drops into a green valley" },
  { title: "Autumn", about: "Warm, best with a light theme", photo: photos.autumn, alt: "A path under trees with orange leaves" },
  { title: "Lake", about: "Cool, and easy on the eyes", photo: photos.lake, alt: "A turquoise lake between dark trees and steep mountains" },
  { title: "Forest", about: "Soft light behind your windows", photo: photos.forest, alt: "Sunlight that falls through mist between tall trees" },
  { title: "Dunes", about: "Lots of empty sky for icons", photo: photos.dune, alt: "Red sand dunes under a clear evening sky" },
  { title: "Northern lights", about: "Made for the dark theme", photo: photos.aurora, alt: "Green northern lights over snowy mountains and still water" },
  { title: "Coast", about: "Quiet blue on both screens", photo: photos.coast, alt: "Steep green cliffs beside a beach and a turquoise sea" },
];

export default function CoverFlowBasic() {
  const [index, setIndex] = useState(3);
  const [used, setUsed] = useState(5);

  return (
    <CoverFlow
      label="Wallpapers for your workspace"
      defaultIndex={3}
      onIndexChange={setIndex}
      items={wallpapers.map(({ title, about, photo, alt }) => ({ id: title, title, about, picture: <img src={photo(544, 680)} alt={alt} draggable={false} /> }))}
      action={
        <Button variant={used === index ? "secondary" : "default"} onClick={() => setUsed(index)} className="min-w-48">
          {used === index ? "Your wallpaper" : "Use this wallpaper"}
        </Button>
      }
      className="max-w-4xl"
    />
  );
}
