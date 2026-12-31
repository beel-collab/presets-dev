import { FeatureIntro } from "@/components/presets/feature-intro";
import { group, points } from "./sample";

export default function FeatureIntroBasic() {
  return (
    <FeatureIntro
      title="Find the day that suits your team"
      text="No more forty messages about one meeting. Ask your team once, and see the best day while the answers come in."
      action={{ label: "Ask your team", href: "#sign-up" }}
      group={group}
      points={points}
    />
  );
}
