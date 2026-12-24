"use client";

import React from "react";
import { ImagePlus } from "lucide-react";

/**
 * Shown where a customer portrait belongs, but only while editing or previewing.
 * Live pages render nothing at all when no photo was uploaded.
 */
export function PortraitPlaceholder({
  color,
  className = "",
}: {
  color: string;
  className?: string;
}) {
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-2 border-2 border-dashed text-center ${className}`}
      style={{ borderColor: `${color}88`, color }}
    >
      <ImagePlus className="h-6 w-6" aria-hidden="true" />
      <span className="px-3 text-[11px] font-semibold tracking-wide">Your photo goes here</span>
    </div>
  );
}