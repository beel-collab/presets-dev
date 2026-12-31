"use client";

import { useRef } from "react";
import { TranslateText, type TranslateTextProps } from "@/components/presets/translate-text";
import { thanks, translate } from "./sample";

export default function TranslateTextFailed() {
  const tries = useRef(0);

  // The first try goes wrong here, so you can see what people see.
  const sometimes: TranslateTextProps["translate"] = async (request) => {
    const text = await translate(request);
    if (tries.current++ === 0) throw new Error("No connection");
    return { text, from: "ja" };
  };
  return <TranslateText text={thanks} to="en" translate={sometimes} className="max-w-md rounded-2xl bg-muted p-4" />;
}
