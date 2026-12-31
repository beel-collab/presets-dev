"use client";

import { Directory } from "@/components/presets/directory";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { me, now, people, places } from "./sample";

export default function DirectoryBasic() {
  return <Directory company="Presets" logo={<PresetsLogo />} people={people} places={places} me={me} now={now} chatHref={({ id }) => `#chat-${id}`} />;
}
