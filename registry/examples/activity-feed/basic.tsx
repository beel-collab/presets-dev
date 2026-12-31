"use client";

import { ActivityFeed, type ActivityKind } from "@/components/presets/activity-feed";
import { AppLogo } from "@/registry/examples/logos/app-logo";
import { loadSample, sampleEvents } from "./sample";

const kinds: ActivityKind[] = [
  { value: "deploys", label: "Deploys", icon: <AppLogo app="vercel" /> },
  { value: "code", label: "Code", icon: <AppLogo app="github" /> },
  { value: "errors", label: "Errors", icon: <AppLogo app="sentry" /> },
  { value: "comments", label: "Comments", icon: <AppLogo app="linear" /> },
];

export default function ActivityFeedBasic() {
  return <ActivityFeed events={sampleEvents} kinds={kinds} onLoad={loadSample} />;
}
