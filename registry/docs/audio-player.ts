import type { ComponentDocs } from "./types";

export const audioPlayer: ComponentDocs = {
  name: "audio-player",
  whenToUse: ["An album, a course or a show with several parts, with AudioPlayerList.", "Songs, talks and other recordings on a page.", "Voice notes in a conversation, with the note variant.", "Listening to a new recording before it is sent."],
  whenNotToUse: ["A call with its written words and speakers. Use call-summary.", "Recording. Use voice-recorder.", "Short sounds after a press, such as a click or a bell."],
  examples: [
    { title: "A player with a list", description: "Press play. The next track starts by itself. The sounds are made in the browser for this page.", file: "examples/audio-player/list.tsx" },
    { title: "A song", description: "Press play, or drag on the wave.", file: "examples/audio-player/basic.tsx" },
    { title: "Voice notes", description: "Starting one stops the one before.", file: "examples/audio-player/notes.tsx" },
    { title: "A long recording", description: "It goes on where people stopped, has buttons to jump, and a saved wave.", file: "examples/audio-player/long.tsx" },
  ],
  parts: [
    {
      name: "AudioPlayer",
      props: [
        { name: "src", type: "string | Blob", description: "The address of the file, or the sound itself, such as a new recording." },
        { name: "title", type: "string", description: "What people hear. Also its name for screen readers." },
        { name: "description", type: "ReactNode", description: "A second line, such as who speaks or sings. Not in the note variant." },
        { name: "cover", type: "ReactNode", description: "A picture on the left, usually an img. Not in the note variant." },
        { name: "variant", type: '"card" | "note"', default: '"card"', description: "note is one line for a message. It takes the color of the text around it." },
        { name: "peaks", type: "number[]", description: "How loud it is from start to end, from 0 to 1. Without it the player reads the file and finds out." },
        { name: "seconds", type: "number", description: "The length, when you know it. It shows before the file is there." },
        { name: "startSeconds", type: "number", default: "0", description: "Where it starts, such as the place where people stopped last time." },
        { name: "speeds", type: "number[]", default: "[1, 1.5, 2]", description: "The button goes through these. One speed hides the button." },
        { name: "skipSeconds", type: "number", description: "Adds two buttons that jump back and forward, such as 15." },
        { name: "onEnded", type: "() => void", description: "Called when it was played to the end. Use it to start the next one." },
      ],
    },
    {
      name: "AudioPlayerList",
      description: "A whole player with a large picture, speed, and the list of tracks. In audio-player-list.tsx.",
      props: [
        { name: "tracks", type: "Track[]", description: "Each has id, title and src, and may have description, cover, seconds and peaks. They play in this order." },
        { name: "title", type: "string", description: "The name of the list, such as an album or a show." },
        { name: "value / defaultValue", type: "string", default: "The first track", description: "The id of the track in the player." },
        { name: "onValueChange", type: "(id: string) => void", description: "Runs when another track comes in, also by itself at the end of one." },
        { name: "speeds", type: "number[]", default: "[1, 1.25, 1.5, 2]", description: "The button goes through these. One speed hides it." },
        { name: "skipSeconds", type: "number", description: "Adds buttons that jump back and forward, for talks and episodes." },
      ],
    },
    {
      name: "AudioPlayerWave",
      description: "Only the picture of the sound, in audio-player-wave.tsx. The CSS variable --played, from 0 to 1, fills it.",
      props: [{ name: "peaks", type: "number[]", description: "How loud it is from start to end, from 0 to 1. Without it there is a row of dots." }],
    },
    {
      name: "readPeaks",
      description: "Reads a file and gives its peaks, in audio-player-sound.ts. Call it once when a sound is uploaded, and save the numbers.",
      props: [{ name: "src", type: "string | Blob", description: "The sound. Works in the browser only." }],
    },
  ],
  keyboard: [
    { keys: "Space", action: "On the wave: plays or pauses." },
    { keys: "Arrow keys", action: "Go 5 seconds back or forward." },
    { keys: "Page Up / Page Down", action: "Go 30 seconds forward or back." },
    { keys: "Home / End", action: "Go to the start or the end." },
  ],
  accessibility: [
    "The wave is a real slider. It says the place and the length, such as 0:12 of 1:20.",
    "The play button says what it plays, so a list of voice notes makes sense when it is read out.",
    "The part that was played is stronger, not only another color. The time says it too.",
    "A sound never starts by itself. In a list, the next track starts only after one that people played, and its name is read out.",
    "A file that does not load says so, with a way to try again.",
  ],
  aiNotes: [
    "For more than one track use AudioPlayerList, and not many players below each other. Voice notes are the exception.",
    "Pass seconds for every track of a list. The player opens only the file that is in it.",
    "Files over 12 MB, and files from a server that does not allow it (CORS), show dots in place of the wave. Pass peaks for them.",
    "Pass seconds for recordings made in the browser. Some browsers do not write the length into the file.",
    "For the note variant in a colored bubble, set the background and the text color on it. The wave and the buttons follow the text color.",
    "Write a title for every one, also for notes, where it is not visible.",
    "Do not add your own audio element next to it. Starting one player stops the others by itself.",
    "Give the same Blob object on every render. A new one starts the player again from the beginning.",
  ],
  related: ["voice-recorder", "voice-input", "call-summary"],
};
