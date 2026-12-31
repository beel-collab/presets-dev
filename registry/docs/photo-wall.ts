import type { ComponentDocs } from "./types";

export const photoWall: ComponentDocs = {
  name: "photo-wall",
  whenToUse: ["An album or a search with many pictures of different shapes.", "Pictures that people look through and open one by one."],
  whenNotToUse: ["A few chosen pictures. Use photo-viewer with your own grid.", "Pictures with a name, a price or buttons. Use product-list or file-browser.", "One picture at a time. Use carousel."],
  examples: [
    { title: "A library that grows", description: "Press a picture to see it large. More arrive when you scroll near the end.", file: "examples/photo-wall/basic.tsx" },
    { title: "When more pictures do not load", description: "With lower rows. The first try to load more fails.", file: "examples/photo-wall/failed.tsx" },
  ],
  parts: [
    {
      name: "PhotoWall",
      props: [
        { name: "photos", type: "WallPhoto[]", description: "The pictures: src, alt, width and height, and if you like preview, the address of a small version, and caption." },
        { name: "label", type: "string", description: "What the pictures are. The name of the list and of the large view." },
        { name: "rowHeight", type: "number", default: "200", description: "The lowest height of a row in pixels. Rows grow a little to fill the width, and are lower on a phone." },
        { name: "hasMore", type: "boolean", default: "false", description: "Whether there are more pictures to load. Gray places show at the end." },
        { name: "onLoadMore", type: "() => unknown", description: "Called when people come near the end. Return a promise, and add the new pictures to photos. When it fails, people can try again." },
        { name: "empty", type: "ReactNode", default: '"No pictures yet."', description: "What shows when there is no picture." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes from picture to picture, in the order you see." },
    { keys: "Enter or Space", action: "Shows the picture large. There, the arrow keys go to the next ones." },
  ],
  accessibility: [
    "It is a list with a name, and each picture is a button with its alt text.",
    "The order for the keyboard is the order on the page, row by row.",
    "It says when more pictures are loading, and how many there are after that.",
    "After closing the large view, the focus is back on the small picture.",
  ],
  aiNotes: [
    "width and height are needed, the size of the file in pixels. Save them when a picture is uploaded. The rows are right before a single picture has loaded.",
    "Pass preview, about 640 pixels wide. Without it the wall loads every picture in full size.",
    "Return the promise from onLoadMore, and let it fail when loading fails. Do not also load more on your own scroll event.",
    "Add new pictures at the end of photos. Pictures added at the start move the whole wall.",
    "Very wide and very tall pictures are cut a little in the wall, to between 1:2 and 2:1. The large view shows them whole.",
    "Do not put a footer that people need below a wall with hasMore. They only reach it when all pictures are there.",
  ],
  related: ["photo-viewer", "carousel", "product-list", "file-browser"],
};
