import { Avatar } from "@/components/presets/avatar";
import { Card } from "@/components/presets/card";
import { HoverCard, HoverCardTrigger } from "@/components/presets/hover-card";
import { type Status, StatusDot } from "@/components/presets/status-dot";
import { photos } from "@/registry/examples/avatar/photos";

const lena = { name: "Lena Hoff", src: photos.lena, job: "Product designer", about: "Draws the new checkout. Ask her about forms, receipts and refunds.", status: "busy", now: "In a meeting until 3 PM" } as const;
const owen = { name: "Owen Adams", src: photos.owen, job: "Engineer", about: "Builds the payments. Ask him why a card was declined.", status: "online", now: "Online" } as const;

export default function HoverCardPeople() {
  return (
    <Card className="w-full max-w-lg flex-row gap-3 p-4 text-sm">
      <Avatar name="Sam Ortiz" src={photos.sam} aria-hidden="true" />
      <div>
        <p>
          <span className="font-medium">Sam Ortiz</span> <span className="text-muted-foreground">2 hours ago</span>
        </p>
        {/* Below, so the card does not hide who wrote this. On a phone it is narrower, so it ends in line with the message. */}
        <HoverCard side="bottom" className="w-62 sm:w-76">
          <p className="mt-1 leading-6">The new checkout is ready to try.</p>
          <p className="mt-2 leading-6">
            <HoverCardTrigger href="#lena-hoff" card={<Person {...lena} />}>
              Lena
            </HoverCardTrigger>{" "}
            drew it and{" "}
            <HoverCardTrigger href="#owen-adams" card={<Person {...owen} />}>
              Owen
            </HoverCardTrigger>{" "}
            built it.
          </p>
          <p className="mt-4 leading-6">
            The rest is in{" "}
            <HoverCardTrigger
              href="#checkout-plan"
              card={
                <>
                  <p className="text-base font-semibold">Checkout plan</p>
                  <p className="mt-1 leading-5.5">Three steps become one page. Address and card stay filled in when people come back.</p>
                  <p className="mt-3 border-t pt-3 text-muted-foreground">Changed by Paige Nash yesterday</p>
                </>
              }
            >
              the plan
            </HoverCardTrigger>
            .
          </p>
        </HoverCard>
      </div>
    </Card>
  );
}

function Person({ name, src, job, about, status, now }: { name: string; src: string; job: string; about: string; status: Status; now: string }) {
  return (
    <>
      <div className="flex items-center gap-3">
        <Avatar name={name} src={src} size="lg" aria-hidden="true" />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold">{name}</p>
          <p className="truncate text-muted-foreground">{job}</p>
        </div>
      </div>
      <p className="mt-3 leading-5.5 text-pretty">{about}</p>
      <StatusDot status={status} label={now} className="mt-3 flex border-t pt-3 text-muted-foreground" />
    </>
  );
}
