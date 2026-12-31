"use client";

import { Banner } from "@/components/presets/banner";

// Tomorrow evening, so this sample never ends. Replace it with a fixed date, such as "2027-03-01T18:00:00Z".
const end = new Date();
end.setHours(end.getHours() + 17, 45, 0, 0);

export default function BannerCountdown() {
  return (
    <Banner
      aria-label="Offer"
      className="rounded-lg bg-purple-soft text-purple-ink"
      messages={[
        {
          id: "early-price",
          text: "The early price is $12 a month.",
          until: end,
          link: { label: "Keep this price", href: "#pricing" },
        },
      ]}
    />
  );
}
