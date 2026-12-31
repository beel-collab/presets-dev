"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import { Wheel, WheelPicker } from "@/components/presets/wheel-picker";

const hours = Array.from({ length: 13 }, (_, value) => ({ value, label: `${value} h` }));
const minutes = Array.from({ length: 12 }, (_, index) => ({ value: index * 5, label: `${index * 5} min` }));

export default function WheelPickerDrawer() {
  const [saved, setSaved] = useState([1, 20]);
  const [[hour, minute], setDraft] = useState(saved);

  return (
    <Drawer side="bottom" onOpenChange={(open) => open && setDraft(saved)}>
      <DrawerTrigger render={<Button variant="secondary" />}>
        Time limit: {saved[0]} h {saved[1]} min
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Time limit of a run</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <WheelPicker aria-label="Time" className="mx-auto max-w-xs">
            <Wheel label="Hours" options={hours} value={hour} onValueChange={(next) => setDraft([next, minute])} />
            <Wheel label="Minutes" options={minutes} value={minute} onValueChange={(next) => setDraft([hour, next])} />
          </WheelPicker>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button size="lg" />} disabled={hour + minute === 0} onClick={() => setSaved([hour, minute])}>
            Set limit
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
