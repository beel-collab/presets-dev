import type { ComponentDocs } from "./types";

export const imageGeneration: ComponentDocs = {
  name: "image-generation",
  whenToUse: ["An app where people describe a picture and an AI makes it.", "Choosing one of several versions, and going on from there."],
  whenNotToUse: ["Pictures that are ready already. Use a photo viewer or a carousel.", "One picture inside a longer talk. Put it into a message."],
  examples: [
    { title: "Four versions", description: "Press “Change this one”, or describe an oak kitchen.", file: "examples/image-generation/basic.tsx" },
    { title: "Before and after", description: "A changed picture stands beside the one it came from. Keeping it fails here.", file: "examples/image-generation/changed.tsx" },
    { title: "Nothing yet", description: "A few ideas to start from.", file: "examples/image-generation/empty.tsx" },
  ],
  parts: [
    {
      name: "ImageGeneration",
      props: [
        { name: "generate", type: "GeneratePictures", description: "Makes the pictures. It gets { prompt, shape, count, from, signal } and yields parts: progress, picture and failed, each with the index of its picture. Throw an error when nothing worked." },
        { name: "onKeep", type: "(picture: GeneratedPicture) => Promise<void>", description: "Saves the picture people want. Throw an error when it did not work." },
        { name: "defaultRounds", type: "PictureRound[]", description: "Pictures that are already there, oldest first." },
        { name: "ideas", type: "string[]", description: "Descriptions to start from, while there are no pictures." },
        { name: "placeholder", type: "string", default: '"Describe a picture"', description: "The text in the empty box." },
        { name: "...props", type: 'ComponentProps<"div">', description: "Everything else is passed through." },
      ],
    },
    {
      name: "GeneratedPicture",
      description: "A type. One finished picture.",
      props: [
        { name: "id", type: "string", description: "Unique among all pictures." },
        { name: "url", type: "string", description: "The large picture." },
        { name: "alt", type: "string", description: "What is on it, for people who cannot see it." },
        { name: "small", type: "string", description: "A small version for the row of versions." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys in the versions", action: "Show the next or the last version in the same place." },
    { keys: "Enter in the box", action: "Makes the pictures." },
    { keys: "Esc in the box", action: "Goes from changing a picture back to a new one." },
  ],
  accessibility: [
    "The versions are a radio group with names, so people hear which one is on the stage.",
    "How many pictures are ready is announced, not every percent.",
    "Rough versions are hidden from screen readers. The finished picture has its description.",
  ],
  aiNotes: [
    "count is 4 for a new description and 1 for a change or a second try. Yield exactly that many, with index from 0.",
    "When from is there, the prompt says what should be different, such as “at night”. Send both to your model.",
    "Yield a failed part for one picture that did not work. Throwing marks all that are not ready yet.",
    "Pass signal to fetch, because pictures cost money and people press Stop.",
    "preview is a small rough version. The block makes it soft by itself, so do not blur it.",
    "Addresses from a model often stop working after an hour. Copy the picture to your own storage in onKeep.",
  ],
  related: ["prompt-input", "photo-viewer", "ai-chat", "segmented-control"],
};
