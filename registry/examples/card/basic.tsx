import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/presets/card";

const included = ["10 people", "Unlimited projects", "Support within a day"];

export default function CardBasic() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle as="h2" className="text-lg">
            Team plan
          </CardTitle>
          <Badge variant="purple">Most popular</Badge>
        </div>
        <CardDescription>For small teams that share their work.</CardDescription>
      </CardHeader>
      <CardContent>
        <p>
          <span className="text-4xl font-semibold tracking-tight">$29</span> <span className="ms-1 text-muted-foreground">per month</span>
        </p>
        <ul className="mt-5 grid gap-2.5">
          {included.map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <span className="grid size-5 place-items-center rounded-full bg-green-soft text-green-ink">
                <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              {item}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button className="w-full">Choose Team</Button>
      </CardFooter>
    </Card>
  );
}
