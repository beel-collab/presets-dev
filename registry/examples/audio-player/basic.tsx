"use client";

import { useState } from "react";
import { AudioPlayer } from "@/components/presets/audio-player";
import { photos } from "@/registry/examples/cover-flow/photos";
import { makeTune } from "./tune";

export default function AudioPlayerBasic() {
  // Made from numbers here. In your app, give the address of a file.
  const [tune] = useState(makeTune);
  return <AudioPlayer src={tune} title="Forest morning" description="Music to work to, track 3" cover={<img src={photos.forest(160, 160)} alt="" />} className="max-w-xl" />;
}
