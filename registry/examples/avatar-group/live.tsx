"use client";

import { useState } from "react";
import { AvatarGroup } from "@/components/presets/avatar-group";
import { Button } from "@/components/presets/button";

const everyone = ["Lena Hoff", "Owen Adams", "Paige Nash", "Sam Ortiz", "Jonas Weber", "Mia Castell", "Tyler Hart", "Elin Berg"];

export default function AvatarGroupLive() {
  const [names, setNames] = useState(everyone.slice(0, 3));

  return (
    <div className="grid justify-items-center gap-6">
      <AvatarGroup label="Reading now" people={names.map((name) => ({ name }))} size="lg" />
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={names.length === everyone.length}
          focusableWhenDisabled
          onClick={() => setNames([...names, ...everyone.filter((name) => !names.includes(name)).slice(0, 1)])}
        >
          Someone joins
        </Button>
        <Button variant="secondary" size="sm" disabled={names.length === 1} focusableWhenDisabled onClick={() => setNames(names.filter((_, index) => index !== 1))}>
          Someone leaves
        </Button>
      </div>
    </div>
  );
}
