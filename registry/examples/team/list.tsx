import { Team } from "@/components/presets/team";
import { people } from "./sample";

export default function TeamList() {
  return <Team layout="list" title="The people behind Presets" text="A small team that builds the platform and answers your questions." people={people} />;
}
