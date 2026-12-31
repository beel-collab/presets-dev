"use client";

import { Trading } from "@/components/presets/trading";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { account, companies, server, watched } from "./sample";

// Stands in for your server.
const saveWatched = () => new Promise((resolve) => setTimeout(resolve, 300));

export default function TradingBasic() {
  return <Trading company="Presets" logo={<PresetsLogo />} companies={companies} watched={watched} account={account} server={server} onWatchedChange={saveWatched} defaultShares={20} defaultLook="candles" isSample />;
}
