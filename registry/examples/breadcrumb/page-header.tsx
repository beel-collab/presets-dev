import { Breadcrumb } from "@/components/presets/breadcrumb";
import { Button } from "@/components/presets/button";

export default function BreadcrumbPageHeader() {
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <div className="flex h-11 items-center gap-4 border-b pr-2 pl-4">
        <Breadcrumb
          items={[
            { title: "Presets", href: "#presets" },
            { title: "Projects", href: "#projects" },
            { title: "Spring launch", href: "#spring-launch" },
            { title: "Documents", href: "#documents" },
            { title: "Checkout plan", href: "#checkout-plan" },
          ]}
        />
        <Button variant="secondary" size="sm">
          Share
        </Button>
      </div>
      <div className="px-4 py-5 sm:py-6">
        <h1 className="text-2xl font-semibold tracking-tight">Checkout plan</h1>
        <p className="mt-2 max-w-prose text-balance text-sm leading-6 text-muted-foreground">
          Three steps become one page. The address and the card stay filled in when people come back later.
        </p>
      </div>
    </div>
  );
}
