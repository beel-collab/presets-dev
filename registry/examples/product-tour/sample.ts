import { photos } from "@/registry/examples/cover-flow/photos";

export const pages = [
  { name: "Home page", editor: "Lena Hoff", edited: "Changed today", visits: "12,480 visits this week", state: "Live", tint: "green", src: photos.lake(192, 144), alt: "A turquoise lake between dark trees and steep mountains" },
  { name: "Code review agents", editor: "Owen Adams", edited: "Changed yesterday", visits: "goes live on Monday", state: "In review", tint: "blue", src: photos.aurora(192, 144), alt: "Green northern lights over snowy mountains and still water" },
  { name: "Jobs", editor: "Nobody yet", edited: "Made from a template", visits: "", state: "Draft", tint: "secondary", src: photos.forest(192, 144), alt: "Sunlight that falls through mist between tall trees" },
] as const;
