"use client";

import React, { useEffect, useState } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(targetIso: string): TimeLeft {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function CountdownTimer({
  targetIso,
  variant = "royal-boxes",
  accentColor = "#D4A853",
  textColor = "#1A1A2E",
  surfaceColor = "rgba(255,255,255,0.06)",
}: {
  targetIso: string;
  variant?: "royal-boxes" | "editorial-hairline" | "pill-luxe" | "minimal-mono";
  accentColor?: string;
  textColor?: string;
  surfaceColor?: string;
}) {
  // Defer Date.now() calculation to client effect to avoid SSR/client hydration mismatch
  const [left, setLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setLeft(computeTimeLeft(targetIso));
    const initId = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(timer);
    };
  }, [targetIso]);

  const items = [
    { label: "DAYS", value: left ? String(left.days).padStart(2, "0") : "--" },
    { label: "HOURS", value: left ? String(left.hours).padStart(2, "0") : "--" },
    { label: "MINS", value: left ? String(left.minutes).padStart(2, "0") : "--" },
    { label: "SECS", value: left ? String(left.seconds).padStart(2, "0") : "--" },
  ];

  if (variant === "editorial-hairline") {
    return (
      <div className="grid grid-cols-4 divide-x border-y py-4" style={{ borderColor: `${accentColor}45` }}>
        {items.map((item) => (
          <div key={item.label} className="px-2 text-center" style={{ borderColor: `${accentColor}30` }}>
            <div className="font-serif-bodoni text-2xl sm:text-3xl" style={{ color: textColor }}>
              {item.value}
            </div>
            <div
              className="font-sans-montserrat mt-1 text-[9px] tracking-[0.25em]"
              style={{ color: accentColor }}
            >
              {item.label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "minimal-mono") {
    return (
      <div className="flex flex-wrap items-center justify-center gap-4">
        {items.map((item, idx) => (
          <React.Fragment key={item.label}>
            <div className="text-center">
              <span className="font-sans-space text-2xl font-bold sm:text-3xl" style={{ color: textColor }}>
                {item.value}
              </span>
              <span
                className="font-sans-space ml-1 text-[10px] tracking-widest opacity-70"
                style={{ color: accentColor }}
              >
                {item.label[0]}
              </span>
            </div>
            {idx < 3 && (
              <span className="text-lg opacity-40" style={{ color: accentColor }}>
                :
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
      {items.map((item) => (
        <div
          key={item.label}
          className={`flex flex-col items-center justify-center border px-2 py-3 sm:py-4 ${
            variant === "pill-luxe" ? "rounded-2xl" : "rounded-lg"
          }`}
          style={{
            borderColor: `${accentColor}45`,
            backgroundColor: surfaceColor,
          }}
        >
          <span
            className="font-serif-cormorant text-2xl font-semibold sm:text-4xl"
            style={{ color: textColor }}
          >
            {item.value}
          </span>
          <span
            className="font-sans-montserrat mt-1 text-[9px] tracking-[0.24em] uppercase"
            style={{ color: accentColor }}
          >
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
