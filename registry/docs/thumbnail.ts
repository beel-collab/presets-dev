import type { ComponentDocs } from "./types";

export const thumbnail: ComponentDocs = {
  name: "thumbnail",
  whenToUse: ["Files and photos next to a message, in a form or in a row.", "When some files have a picture and others do not."],
  whenNotToUse: [
    "A person. Use an avatar.",
    "Choosing and sending files. Use a file upload, which has thumbnails inside.",
    "Large photos to look at. Use a photo viewer or a photo wall.",
  ],
  examples: [
    { title: "Basic", description: "A photo, a video, two files and one that is still on its way.", file: "examples/thumbnail/basic.tsx" },
    { title: "Press to open", description: "The last picture does not load, so its kind shows.", file: "examples/thumbnail/open.tsx" },
    { title: "Sizes", file: "examples/thumbnail/sizes.tsx" },
  ],
  parts: [
    {
      name: "Thumbnail",
      props: [
        { name: "name", type: "string", description: "The name of the file, with its ending, such as \"plan.pdf\". The ending gives the color and the word when there is no picture." },
        { name: "src", type: "string", description: "The address of a small picture. For a video, a still from it." },
        { name: "alt", type: "string", default: "name", description: "What the picture shows. Use \"\" when the name stands next to it." },
        { name: "size", type: '"sm" | "default" | "lg" | "xl"', default: '"default"', description: "40, 56, 80 or 112 pixels." },
        { name: "progress", type: "number", description: "From 0 to 1, while the file is sent. The ring goes away at 1." },
        { name: "duration", type: "string", description: "The length of a video, such as \"0:42\". Adds a play mark. The two large sizes write it out." },
        { name: "onOpen", type: "() => void", description: "Opens it. The picture becomes a button." },
        { name: "onRemove", type: "() => void", description: "Adds an X in the corner." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the picture when it opens something, then to its X." },
    { keys: "Enter or Space", action: "Opens or removes it." },
  ],
  accessibility: [
    "Screen readers say alt, or the name of the file.",
    "The X says which file it removes.",
    "The progress is read as a percentage.",
  ],
  aiNotes: [
    "src is a picture. Do not pass the address of a PDF or a video file. Leave it out when you have no picture.",
    "Always pass the name with its ending. Without the ending it only says \"File\".",
    "For a file people just chose, make src with URL.createObjectURL(file), and give it back with URL.revokeObjectURL when it is gone.",
    "It has no link of its own. Do the opening in onOpen.",
    "The X stands 8 pixels outside the corner. Leave a gap of 12 pixels between thumbnails, and do not cut it off with overflow-hidden.",
  ],
  related: ["file-upload", "photo-viewer", "avatar"],
};
