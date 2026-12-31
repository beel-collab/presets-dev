import type { ComponentDocs } from "./types";

export const voiceMode: ComponentDocs = {
  name: "voice-mode",
  whenToUse: ["A talk by voice, where the AI answers with a voice too.", "Cars, server rooms and workshops, where people have no hand free."],
  whenNotToUse: ["Speaking instead of typing one message. Use voice input.", "A recording of a call that is over. Use a call summary."],
  examples: [
    { title: "A talk", description: "Everything in it is played by the example. Interrupt it, mute it, or end it.", file: "examples/voice-mode/basic.tsx" },
    { title: "States", description: "The shape says what is going on, also without color. Mute it while it listens.", file: "examples/voice-mode/states.tsx" },
    { title: "Your microphone", description: "The shape follows your real voice. Nothing leaves your browser.", file: "examples/voice-mode/microphone.tsx" },
  ],
  parts: [
    {
      name: "VoiceMode",
      description: "The whole view. It holds no sound itself. Your app opens the microphone and plays the voice.",
      props: [
        { name: "state", type: '"connecting" | "listening" | "thinking" | "speaking" | "failed"', description: "What is going on." },
        { name: "level", type: "() => number", description: "How loud it is right now, from 0 to 1. The microphone while it listens, the voice of the AI while it speaks. Read for each frame." },
        { name: "turns", type: "VoiceTurn[]", description: "Everything that was said, oldest first: id, from, text, spoken and interrupted." },
        { name: "muted", type: "boolean", description: "Whether the microphone is off." },
        { name: "onMutedChange", type: "(muted: boolean) => void", description: "Called when people mute or unmute." },
        { name: "onInterrupt", type: "() => void", description: "Stops the voice and listens again." },
        { name: "onEnd", type: "() => void", description: "Ends the talk. Let go of the microphone here." },
        { name: "onRetry", type: "() => void", description: "Connects again after it failed. Without it there is no button." },
        { name: "error", type: "ReactNode", default: "about the connection", description: "What went wrong, and what people can do." },
        { name: "defaultCaptions", type: "boolean", default: "true", description: "Shows the words at the start." },
        { name: "...props", type: 'ComponentProps<"div">', description: "Everything else is passed through." },
      ],
    },
    {
      name: "VoiceShape",
      description: "Only the shape, from voice-mode-shape. For a small one in your own view.",
      props: [
        { name: "mode", type: '"listening" | "thinking" | "speaking" | "quiet"', description: "Which form it takes." },
        { name: "level", type: "() => number", description: "How loud it is right now, from 0 to 1." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes through captions, mute, interrupt and end." },
    { keys: "Enter or Space", action: "Presses the button." },
  ],
  accessibility: [
    "The state is always there in words, and read out when it changes.",
    "The captions are not read out, because people hear the voice already. They can be read with the arrow keys.",
    "With less motion the shape does not turn or glide. Only its size follows the sound.",
    "Each state has its own form, not only a color.",
  ],
  aiNotes: [
    "level is a function, not a number. Keep it stable with useCallback and read a ref in it. State that changes 60 times a second makes the page slow.",
    "Give the level of the voice you play while it speaks, with an AnalyserNode on that sound. Not the microphone, because it hears the speaker.",
    "Let people interrupt by talking too: when the microphone hears words while it speaks, do the same as in onInterrupt.",
    "When interrupted, set spoken to what was really played and interrupted to true, and send only those words back to your model.",
    "Stop the tracks of the microphone in onEnd and when the view goes away. Or the browser shows that the page still listens.",
    "Browsers only play sound after a press. So open this view from a button.",
    "openMicrophone from voice-microphone, which comes with voice-input, gives you a fitting level.",
  ],
  related: ["voice-input", "ai-chat", "call-summary", "agent-status"],
};
