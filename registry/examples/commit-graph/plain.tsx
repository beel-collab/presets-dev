import { CommitGraph } from "@/components/presets/commit-graph";

const commits = [
  { id: "4f1ce09", title: "Merge release and hotfix", parents: ["a90b3d2", "77e1c5a", "c3d8f10"], branches: ["trunk"] },
  { id: "77e1c5a", title: "Turn off the old login", parents: ["5b20e8f"] },
  { id: "c3d8f10", title: "Limit sign-in tries to five a minute", parents: ["5b20e8f"], branches: ["hotfix"] },
  { id: "a90b3d2", title: "Move sessions to the new store", parents: ["5b20e8f"] },
  { id: "5b20e8f", title: "Write down who signed in, and where", parents: [] },
];

export default function CommitGraphPlain() {
  return <CommitGraph label="Last changes" commits={commits} trunk="trunk" className="max-w-md" />;
}
