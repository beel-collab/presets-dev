import { StoryStage } from "@/components/presets/story-stage";
import { stories } from "./sample";

export default function StoryStageBasic() {
  return <StoryStage title="Four teams that stopped waiting for their tools" stories={stories} />;
}
