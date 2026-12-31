"use client";

import { useId } from "react";
import { buttonVariants } from "@/components/presets/button-variants";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import type { Setting, SettingValue } from "@/components/presets/settings-search-pages";
import { Skeleton } from "@/components/presets/skeleton";
import { Switch } from "@/components/presets/switch";
import { cn } from "@/lib/utils";

interface SettingRowProps {
  setting: Setting;
  value?: SettingValue;
  /** The search brought people here. */
  found: boolean;
  problem?: string;
  loading?: boolean;
  onChange: (value: SettingValue) => void;
}

export function SettingRow({ setting, value, found, problem, loading, onChange }: SettingRowProps) {
  const id = useId();
  const { name, description, type, choices = [], link } = setting;
  const isShort = choices.length <= 3 && choices.reduce((sum, { label }) => sum + label.length, 0) <= 24;
  return (
    <div
      data-setting={setting.id}
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2.5 px-4 py-4 transition-colors duration-700 motion-reduce:transition-none @2xl:px-5",
        found && "bg-yellow-soft duration-0",
      )}
    >
      <div className="min-w-0 flex-1 basis-40">
        <p id={id} className="font-medium wrap-anywhere">
          {name}
        </p>
        {description && (
          <p id={`${id}-more`} className="mt-0.5 text-pretty text-muted-foreground">
            {description}
          </p>
        )}
        <p role="alert" className="text-destructive empty:hidden">
          {problem}
        </p>
      </div>
      {loading && type !== "link" ? (
        <Skeleton className={type === "switch" ? "h-5 w-9 rounded-full" : "h-8 w-full @md:w-48"} />
      ) : type === "switch" ? (
        <Switch aria-labelledby={id} aria-describedby={description && `${id}-more`} checked={Boolean(value)} onCheckedChange={onChange} />
      ) : type === "choice" && isShort ? (
        <SegmentedControl aria-labelledby={id} options={choices} value={String(value ?? "")} onValueChange={onChange} className="w-full @md:w-auto" />
      ) : type === "choice" ? (
        <Select items={choices} value={String(value ?? "")} onValueChange={(next) => next !== null && onChange(next)}>
          <SelectTrigger aria-labelledby={id} className="w-full @md:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {choices.map((choice) => (
              <SelectItem key={choice.value} value={choice.value}>
                {choice.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <a href={link?.href} aria-describedby={id} className={buttonVariants({ variant: "secondary", size: "sm" })}>
          {link?.label}
        </a>
      )}
    </div>
  );
}
