import type { ComponentDocs } from "./types";

export const voiceInput: ComponentDocs = {
  name: "voice-input",
  whenToUse: ["Letting people speak instead of type in a prompt input.", "Recording a short voice note."],
  whenNotToUse: ["A live talk with an AI that answers in sound. This records first and sends after.", "Adding a sound file. Use the files of prompt input."],
  examples: [
    { title: "Basic", description: "The words show while people speak. This one uses a made-up voice, so it does not ask for your microphone.", file: "examples/voice-input/basic.tsx" },
    { title: "With your browser's speech service", description: "Real live words. It sends your voice to the company that makes your browser, unless the browser can do it on your device.", file: "examples/voice-input/browser.tsx" },
    { title: "Only a recording", description: "Without words. The sound stays on this page.", file: "examples/voice-input/microphone.tsx" },
    { title: "When the microphone is blocked", file: "examples/voice-input/blocked.tsx" },
  ],
  parts: [
    {
      name: "VoiceInput",
      props: [
        { name: "onAccept", type: "({ audio, seconds, words, signal }) => unknown", description: "Called with the recording. The bar stays until the promise it returns is done. When it fails, people can try again." },
        { name: "words", type: "string", description: "What was understood so far. Your speech service gives it to you. Start with an empty text, so there is a place for the words. Without it, only the sound shows." },
        { name: "unsureWords", type: "string", description: "The last words, as long as the service may still change them. They show gray." },
        { name: "source", type: "() => Promise<{ level, stop, cancel }>", description: "Starts a recording. Uses the microphone unless you pass your own, such as a speech service." },
        { name: "maxSeconds", type: "number", default: "300", description: "Accepts by itself after this time." },
        { name: "autoStart", type: "boolean", default: "false", description: "Records as soon as it is on the page. Only for a view that people opened to speak. It does not take the focus." },
        { name: "className", type: "string", description: 'For the button. Use "ms-auto" to put it next to the send button.' },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On the button, starts. While it records, uses the text or the recording." },
    { keys: "Esc", action: "Throws the recording away." },
  ],
  accessibility: [
    "Focus goes to the button that accepts when it starts. After it, focus goes to the text, or back to the microphone when people cancel.",
    "What is under the bar cannot get focus while it records.",
    "It says when nothing is heard for four seconds.",
    "Live words are not read out, because the microphone would record that too. People can move to them and read them.",
    "With reduced motion the bars stay in place and only follow the voice.",
  ],
  aiNotes: [
    "It does not turn speech into text. For live words, pass your own source that also sends the sound to a speech service, and put what comes back into words. Without live words, send audio to your server in onAccept.",
    "Tell people where the sound goes. SpeechRecognition in the browser usually sends it to the company that makes the browser, and Firefox does not have it. Your own service gets it too. The piece itself sends nothing.",
    "Set words back to an empty text in source, so an old recording does not show. onAccept gets the last words you passed in.",
    "Return the promise from onAccept and let it fail when it did not work. The recording is kept for another try.",
    "People can cancel while your request runs. Pass signal to fetch, and check signal.aborted before you change the text.",
    "The microphone only works on https and on localhost.",
    "Browsers record different types. Read audio.type, and do not assume webm. Safari makes mp4.",
    "The bar covers the closest parent with the class relative. PromptInput already has it.",
    "Do not use autoStart on a page that just opened. Browsers and people both expect a press first.",
  ],
  related: ["prompt-input", "chat-thread", "file-upload"],
};
