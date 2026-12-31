import type { ComponentDocs } from "./types";

export const providerKeys: ComponentDocs = {
  name: "provider-keys",
  whenToUse: ["People use your app with their own accounts at AI services, and bring a key from each."],
  whenNotToUse: [
    "Keys that you give out for your own API. Use api keys.",
    "Services people allow by signing in there, without a key. Use connect apps.",
    "Any secret with any name. Use env variables.",
  ],
  examples: [
    { title: "Four services", description: "Add a key that starts with hal_ at Osprey Images. It knows where the key belongs.", file: "examples/provider-keys/basic.tsx" },
    { title: "The first key", description: "During the setup, with other words.", file: "examples/provider-keys/first.tsx" },
  ],
  parts: [
    {
      name: "ProviderKeys",
      props: [
        { name: "providers", type: "KeyProvider[]", description: "id, name, about, icon, keyPage and prefix. prefix is how its keys begin, and finds keys that were pasted at the wrong service." },
        { name: "keys", type: "Record<string, ProviderKey>", description: "What is saved, by the id of the service: end, state (works, refused or untested), note, problem and usedFor. Leave it out while you load." },
        { name: "onSave", type: "(provider, key) => Promise<ProviderKey>", description: "Tries the key at the service and saves it only when it works. Throw new Error with a sentence for people when it was refused." },
        { name: "onTest", type: "(provider) => Promise<ProviderKey>", description: "Tries the saved key again. Give back state refused when the service said no, and throw only when the test itself did not work." },
        { name: "onRemove", type: "(provider) => Promise", description: "Deletes the key. Throw an error when it did not work." },
        { name: "title, description", type: "string", description: "The words at the top." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "In the field: tests and saves the key." },
    { keys: "Escape", action: "In the field: closes it without saving." },
  ],
  accessibility: [
    "Works, Refused and Not tested have their own sign and words.",
    "What came out of a test is read out.",
    "After saving, cancelling or removing, the focus is on the first button of the same row.",
    "The field shows dots. Under it stands how long the key is and how it ends, so people can check it without showing it.",
  ],
  aiNotes: [
    "Never send a saved key back to the browser, only its last three or four letters in end. There is no button to show or copy it, and there should not be one.",
    "Try the key from your server, not from the browser. Then lock it away with encryption, and keep it out of logs and error reports.",
    "Replacing must keep the old key until the new one works. The block promises that to people, so do it in this order in onSave.",
    "Refused and not reached are different things. When the service is down, throw an error and leave the state as it was.",
    "Set usedFor, so people know what stops before they remove a key.",
    "The block cleans what was pasted: spaces, quotes, and a name such as MY_KEY= in front. Check the key on your server anyway.",
    "Update state to refused when a real request fails with 401, so people see it here without pressing Test.",
  ],
  related: ["api-keys", "connect-apps", "env-variables", "tool-servers", "model-picker"],
};
