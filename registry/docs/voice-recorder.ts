import type { ComponentDocs } from "./types";

export const voiceRecorder: ComponentDocs = {
  name: "voice-recorder",
  whenToUse: ["Voice notes in a conversation or on a task.", "Any place where a short recording is the answer, and people want to hear it before it goes out."],
  whenNotToUse: ["Turning speech into text. Use voice-input.", "Adding a sound file that is already there. Use file-upload.", "Live calls."],
  examples: [
    { title: "In a conversation", description: "Press the microphone, and your browser asks for it. The recording stays on this page.", file: "examples/voice-recorder/basic.tsx" },
    { title: "A limit, and a first try that fails", description: "With a made-up voice, so it does not ask for your microphone. Send it to see the failure.", file: "examples/voice-recorder/failed.tsx" },
    { title: "When the microphone is blocked", file: "examples/voice-recorder/blocked.tsx" },
  ],
  parts: [
    {
      name: "VoiceRecorder",
      props: [
        { name: "onSend", type: "({ audio, seconds, peaks }) => unknown", description: "Called when people send. The note stays until the promise it returns is done. When it fails, they can try again." },
        { name: "label", type: "string", default: '"Record a voice note"', description: "What the bar says before the first press. Also the name of the button." },
        { name: "maxSeconds", type: "number", default: "300", description: "Pauses by itself after this time. The last ten seconds count down." },
        { name: "source", type: "() => Promise<RecorderSource>", description: "Starts a recording. Uses the microphone unless you pass your own, for tests or another recorder." },
      ],
    },
  ],
  keyboard: [{ keys: "Enter or Space", action: "Presses the button with the focus. After a press, the focus goes to the button people need next." }],
  accessibility: [
    "The browser asks for the microphone only after a press on the button.",
    "Starting and pausing are read out. The time is not read out every second.",
    "A refused, missing or busy microphone is said in words, with what to do about it.",
    "It says when nothing is heard for four seconds.",
    "A note that was thrown away can be brought back until the next recording starts.",
  ],
  aiNotes: [
    "Return the promise of your upload from onSend, and let it fail when the upload fails. Then the note stays. If you catch the error yourself, the note is lost.",
    "Save seconds and peaks together with the sound, and give them to audio-player. Then the note shows at once, and the length is right in every browser.",
    "The type of the sound differs: webm in most browsers, mp4 in Safari. Read audio.type for the file name, do not write .mp3.",
    "It needs https, or localhost. In an iframe, the frame also needs allow=\"microphone\".",
    "Never press it for people when the page opens. The browser would ask for the microphone without a reason.",
    "It sends nothing by itself. Tell people where the recording goes and who can hear it.",
  ],
  related: ["audio-player", "voice-input", "comments", "file-upload"],
};
