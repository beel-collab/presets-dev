import type { ComponentDocs } from "./types";

export const apiKeys: ComponentDocs = {
  name: "api-keys",
  whenToUse: ["The page where people make and revoke the keys that their own programs use."],
  whenNotToUse: [
    "Secrets that an app needs to run. Use environment variables.",
    "Signing in to your product. Use login.",
  ],
  examples: [
    {
      title: "API keys",
      description: "Make a key, copy it, and press Done. That is the last time it can be read.",
      file: "examples/api-keys/basic.tsx",
    },
  ],
  parts: [
    {
      name: "ApiKeys",
      props: [
        { name: "keys", type: "ApiKey[]", description: "Leave it out while you load. The keys of the workspace, with only their first and last letters. icon takes the logo of the app that uses the key." },
        { name: "onCreate", type: "(draft: KeyDraft) => Promise<{ id: string; secret: string }>", description: "Makes a key and returns the whole of it, once. Throw an error when it did not work." },
        { name: "onChange", type: "(id: string, draft: KeyDraft) => Promise<unknown>", description: "Saves another name, access or limit. Throw an error when it did not work." },
        { name: "onRevoke", type: "(id: string) => Promise<unknown>", description: "Stops a key for good. Throw an error when it did not work." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when keys is missing." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the Create key button and the menu of each key." },
    { keys: "Enter in a form", action: "Makes the key or saves the change." },
    { keys: "Escape", action: "Closes the form, menu or question. It never closes a new key that is still on the screen." },
  ],
  accessibility: [
    "A new key takes the focus to Copy key. After Done, the focus moves to the menu of that key in the list.",
    "After a form closes, the focus goes back to the button or menu that opened it. After a key is revoked, it moves to its row.",
    "The number of keys in use, errors, and the warning about a key that was not copied are read out.",
  ],
  aiNotes: [
    "Make the key on your server with a safe random generator, keep only a hash, and return the whole key once from onCreate. The block shows only what came back, and says so when nothing did.",
    "In keys, send only the start and the end of a key. Never send a whole key with the list.",
    "Check access, the limit and the end date on your server for every request. This block only shows them.",
    "lastUsed is plain words. Write them on your server, so they are the same in the first render.",
    "Other content in keys replaces the list. Keys that were revoked stay in view until you leave them out.",
    "Pressing Done without copying shows a warning, and pressing it again closes the key. The browser also asks before the page is closed.",
  ],
  related: ["env-variables", "webhooks", "copy-button", "security-settings", "connect-apps", "webhook-tester"],
};
