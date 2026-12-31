import { Card } from "@/components/presets/card";
import { PromptCache, type PromptCacheRequest } from "@/components/presets/prompt-cache";

const prompt = (chat: number) => [
  { name: "Tools", tokens: 9_800 },
  { name: "Instructions", tokens: 5_400 },
  { name: "Project files", tokens: 31_200 },
  { name: "Chat", tokens: chat },
];

const requests: PromptCacheRequest[] = [
  { id: "1", name: "First question", parts: prompt(180), cached: 0, stored: 46_580 },
  { id: "2", name: "Why is the login slow?", parts: prompt(1_350), cached: 46_580, stored: 1_170 },
  { id: "3", name: "Which tests cover it?", parts: prompt(3_420), cached: 47_750, stored: 2_070 },
  { id: "4", name: "Answer in German", parts: prompt(4_900), cached: 9_800, stored: 41_500, note: "The instructions changed, so everything after them was read in full again." },
  { id: "5", name: "Make it faster", parts: prompt(6_750), cached: 51_300, stored: 1_850 },
  { id: "6", name: "Open a pull request", parts: prompt(9_100), cached: 53_150, stored: 2_350 },
];

export default function PromptCacheBasic() {
  return (
    <Card className="w-full max-w-2xl">
      <PromptCache requests={requests} price={{ read: 3, cached: 0.3, stored: 3.75 }} />
    </Card>
  );
}
