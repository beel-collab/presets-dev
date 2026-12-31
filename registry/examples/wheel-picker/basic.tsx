"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Card, CardContent } from "@/components/presets/card";
import { Wheel, WheelPicker } from "@/components/presets/wheel-picker";

// The days you can plan a release for. In your app they come from your server.
const days = Array.from({ length: 21 }, (_, index) => {
  const date = new Date(Date.UTC(2027, 0, 11 + index));
  const write = (options: Intl.DateTimeFormatOptions) => date.toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
  return { value: date.toISOString().slice(0, 10), label: write({ weekday: "short", month: "short", day: "numeric" }), long: write({ weekday: "short", month: "long", day: "numeric" }) };
});
const hours = Array.from({ length: 12 }, (_, index) => index + 1);
const minutes = ["00", "15", "30", "45"];

export default function WheelPickerBasic() {
  const [day, setDay] = useState("2027-01-14");
  const [hour, setHour] = useState(9);
  const [minute, setMinute] = useState("30");
  const [half, setHalf] = useState("AM");
  const [message, setMessage] = useState("");
  const words = `${days.find(({ value }) => value === day)?.long} at ${hour}:${minute} ${half}`;

  return (
    <Card className="w-full max-w-md">
      <CardContent className="grid grid-cols-1 gap-5">
        <div>
          <p className="text-sm text-muted-foreground">Version 4.2 goes live on</p>
          <h3 className="text-xl font-semibold tracking-tight">{words}</h3>
        </div>
        <WheelPicker aria-label="Day and time">
          <Wheel label="Day" options={days} value={day} onValueChange={setDay} />
          <Wheel label="Hour" options={hours} value={hour} onValueChange={setHour} />
          <Wheel label="Minute" options={minutes} value={minute} onValueChange={setMinute} />
          <Wheel label="Half of the day" options={["AM", "PM"]} value={half} onValueChange={setHalf} />
        </WheelPicker>
        <Button size="lg" onClick={() => setMessage(`Planned. It goes live on ${words}.`)}>
          Choose this time
        </Button>
        <p role="status" className="text-center text-sm text-muted-foreground empty:sr-only">
          {message}
        </p>
      </CardContent>
    </Card>
  );
}
