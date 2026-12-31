import { Avatar } from "@/components/presets/avatar";
import { Reactions } from "@/components/presets/reactions";

export default function ReactionsBasic() {
  return (
    <article className="flex w-full max-w-md gap-3">
      <Avatar name="Paige Nash" />
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-medium">Paige Nash</span> <span className="text-muted-foreground">9:12 AM</span>
        </p>
        <p className="mt-1 text-sm">Version 4.2 is live. Import from CSV now works with files of any size. Thank you all for the testing.</p>
        <Reactions
          className="mt-3"
          defaultValue={[
            { emoji: "🚀", name: "rocket", count: 5, mine: true, people: ["Owen Adams", "Sam Ortiz", "Mira Solberg", "Noah Lindqvist"] },
            { emoji: "🎉", name: "party popper", count: 3, people: ["Owen Adams", "Ines Duarte", "Sam Ortiz"] },
          ]}
        />
      </div>
    </article>
  );
}
