import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { ShareSheet } from "@/components/presets/share-sheet";
import { boathouse } from "./photo";

export default function ShareSheetBasic() {
  return (
    <Card className="w-full max-w-md gap-0 overflow-hidden p-0">
      <img src={boathouse.large} alt="A tall waterfall that drops into a green valley" className="aspect-8/5 w-full object-cover" />
      <div className="flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">Agents that review code</h3>
          <p className="text-sm text-muted-foreground">Live demo, Thursday, April 8</p>
        </div>
        <ShareSheet
          trigger={
            <Button variant="secondary">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 15V4M8 7.5l4-4 4 4M6 11H5v9h14v-9h-1" />
              </svg>
              Share
            </Button>
          }
          title="Agents that review code"
          text="Shall we watch this together?"
          url="https://presets.example/live/code-review"
          image={boathouse.small}
          ways={[
            {
              label: "Print",
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z" />
                </svg>
              ),
              onSelect: () => print(),
            },
            {
              label: "WhatsApp",
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 20l1.2-4A8 8 0 1 1 8.2 19zM9 9.500c.3 2.8 2.4 4.9 5.2 5.200l1-1.7-2-1-.8.8c-.8-.4-1.5-1.1-1.9-1.900l.8-.8-1-2z" />
                </svg>
              ),
              href: "https://wa.me/?text=Shall%20we%20watch%20this%20together%3F%20https%3A%2F%2Fpresets.example%2Flive%2Fcode-review",
            },
          ]}
        />
      </div>
    </Card>
  );
}
