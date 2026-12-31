import type { ComponentDocs } from "./types";

export const connectApps: ComponentDocs = {
  name: "connect-apps",
  whenToUse: ["The page in the settings where people connect other apps to yours, change how each one works, and disconnect them."],
  whenNotToUse: [
    "Keys for programs that people write themselves. Use API keys.",
    "Addresses that hear about events. Use webhooks.",
    "Signing in with an account from somewhere else. Use sign-in options.",
  ],
  examples: [
    {
      title: "Connect apps",
      description: "Connect one, or repair the webhook. Zendesk says no, so you can see that too. Nothing real opens.",
      file: "examples/connect-apps/basic.tsx",
    },
  ],
  parts: [
    {
      name: "ConnectApps",
      props: [
        { name: "apps", type: "ConnectableApp[]", description: "Leave it out while you load. Everything people can connect, each with its mark, what it gets, what it may do, its settings, and what stops without it. For something without a sign-in, pass visit: { before, button, waiting }, the words around the test." },
        { name: "connections", type: "Record<string, Connection>", description: "Leave it out while you load, and pass {} when nothing is connected. What is connected now, by the id of the app: by whom, since when, which account, the settings, and a problem in words when it stopped working." },
        { name: "owner", type: "string", description: "The name of the company or team, as people know it." },
        { name: "calls", type: "ConnectServer", description: "Your server calls: connect, saveSetting and disconnect. Throw an error when one did not work." },
        { name: "visited", type: "{ app, status, reason? }", description: "Set it when people come back from the other app to a new page. The panel opens and says how it ended: connected, cancelled or refused." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when apps or connections are missing." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the search, the connected apps, the kinds and the other apps." },
    { keys: "Left and Right", action: "Moves between the kinds of apps." },
    { keys: "Enter or Space", action: "Opens an app." },
    { keys: "Escape", action: "Clears the search. In the panel it closes it, and stops waiting for the other app." },
  ],
  accessibility: [
    "Each step in the panel moves the focus to its title, so how the visit ended is read out.",
    "After the panel closes, the focus goes to the app in the list, also when it moved there or back.",
    "What the app gets, may do and never does are three lists with headings. The picture of the two marks is hidden, because the words say the same.",
    "A setting that was not saved goes back, and the error is read out.",
  ],
  aiNotes: [
    "Pass connect, saveSetting and disconnect in calls. Settings of one app are saved one after the other. The apps in the example are made up.",
    "The visit starts on your server. In connect, go to your own route with window.location.assign and return new Promise(() => {}). That route makes a random state (and PKCE), keeps it with the session of this person, and sends them to the other app with only the permissions listed in may.",
    "The other app sends people back to a route on your server, never to this page. There, first check that the state is the one you kept and use it only once. Then trade the code for the tokens, save the connection, and send people to this page. Read how it ended on the server and pass it as visited.",
    "Never let the browser see the client secret, the code or a token: not in props, the address or local storage. Keep the tokens encrypted on your server, and renew them there.",
    "When renewing fails, save that in problem as one plain sentence with what no longer happens. It then stands first in the list with Connect again, and settings are kept.",
    "disconnect has to take back the permission at the other app too, and delete the tokens, not only hide the app. Check on your server that this person may connect and disconnect for the team.",
    "Write gets, may and never from the permissions you really ask for. Do not copy the sentences of the example. Load options, such as the channels, on your server.",
  ],
  related: ["api-keys", "webhooks", "settings-search", "security-settings", "sign-in-options", "tool-servers"],
};
