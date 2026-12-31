"use client";

import { useState } from "react";
import { Wheel, WheelPicker } from "@/components/presets/wheel-picker";

const months = Array.from({ length: 12 }, (_, index) => ({ value: index + 1, label: new Date(Date.UTC(2000, index)).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" }) }));
const years = Array.from({ length: 100 }, (_, index) => 2015 - index);
const daysIn = (month: number, year: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

export default function WheelPickerBirthday() {
  const [month, setMonth] = useState(5);
  const [day, setDay] = useState(31);
  const [year, setYear] = useState(1994);
  const count = daysIn(month, year);
  // The 31st goes to the 30th in a short month, and comes back in a long one.
  const shown = Math.min(day, count);

  return (
    <div className="grid w-full max-w-xs gap-3 text-center">
      <p className="text-sm font-medium">Date of birth</p>
      <WheelPicker aria-label="Date of birth">
        <Wheel label="Month" options={months} value={month} onValueChange={setMonth} />
        <Wheel label="Day" options={Array.from({ length: count }, (_, index) => index + 1)} value={shown} onValueChange={setDay} />
        <Wheel label="Year" options={years} value={year} onValueChange={setYear} />
      </WheelPicker>
    </div>
  );
}
