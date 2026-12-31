"use client";

import { ConnectApps, type ConnectServer } from "@/components/presets/connect-apps";
import { sampleApps, sampleConnections } from "./sample";

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

// Stands in for your server and for the other app. Nothing real opens, and Zendesk says no.
const calls: ConnectServer = {
  connect: async (app) => {
    await wait(2600);
    if (app.id === "zendesk") return { status: "refused", reason: "Only an owner of your Zendesk account can allow this. Ask one of them, or sign in there as an owner." };
    const values = Object.fromEntries(app.settings.map(({ id, options }) => [id, options ? options[0].value : true]));
    return { status: "connected", connection: { by: "Lena Hoff", since: "24 December 2026", account: "Presets", values } };
  },
  saveSetting: () => wait(400),
  disconnect: () => wait(700),
};

export default function ConnectAppsBasic() {
  return <ConnectApps apps={sampleApps} connections={sampleConnections} owner="Presets" calls={calls} />;
}
