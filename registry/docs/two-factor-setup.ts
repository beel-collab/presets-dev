import type { ComponentDocs } from "./types";

export const twoFactorSetup: ComponentDocs = {
  name: "two-factor-setup",
  whenToUse: ["Turning on two-step sign-in with an authenticator app, from someone’s own settings or after sign up."],
  whenNotToUse: [
    "Asking for the code when people sign in. Use the one-time code block.",
    "Codes by email or text message. They need no QR code and no key.",
  ],
  examples: [
    {
      title: "Two-factor setup",
      description: "Any six numbers work here, and 000000 shows a wrong code. Do not add this key to a real app.",
      file: "examples/two-factor-setup/basic.tsx",
    },
  ],
  parts: [
    {
      name: "TwoFactorSetup",
      props: [
        { name: "secret", type: "string | null", description: "The new key from your server, in base32. Leave it out while it loads, and gray shapes show." },
        { name: "account", type: "string", description: "The person, as their app will show it." },
        { name: "issuer", type: "string", description: "Your product, as the app will show it." },
        { name: "onConfirm", type: "(code: string) => Promise<string[] | null>", description: "Return the recovery codes, or null when the code is wrong. Throw an error when it did not work." },
        { name: "onFinish", type: "() => void", description: "Called when people say that they saved the recovery codes." },
        { name: "backHref", type: "string", description: "The page people came from, for a link at the end. Without it, there is no link." },
      ],
    },
  ],
  keyboard: [
    { keys: "Typing or pasting", action: "Fills the boxes. The code is checked when all six are filled." },
    { keys: "Tab", action: "Goes to the copy button, the code, and later the recovery codes." },
    { keys: "Space", action: "Ticks that the codes are saved." },
  ],
  accessibility: [
    "The key is there as text, for people who cannot scan the picture.",
    "After a wrong code, the boxes are cleared, the focus goes to the first one, and the reason is read out.",
    "When the recovery codes come, the focus goes to their title.",
    "The browser asks before the page closes while the recovery codes are not saved.",
  ],
  aiNotes: [
    "Make the secret on your server for each person, pass it as secret, and check the code there in onConfirm. Never check it in the browser.",
    "Two-step sign-in is on from the moment onConfirm returns codes, not when people press Finish.",
    "Save only hashes of the recovery codes. Each one works once.",
    "Ask for the password again before this page if people signed in long ago.",
    "The QR code is made in the browser by two-factor-setup-qr.ts. Do not send the key to a website that makes QR codes.",
    "A very long account or product name is cut, so that the picture can hold the key. Choose a short issuer.",
    "The code uses the defaults of all common apps: SHA1, 6 numbers, 30 seconds. Set your server to the same.",
  ],
  related: ["one-time-code", "security-settings", "code-field", "copy-button"],
};
