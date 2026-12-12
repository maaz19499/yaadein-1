import React from "react";

export function HairlineDivider({
  color = "#D4A853",
  className = "",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 max-w-[90px] opacity-40" style={{ backgroundColor: color }} />
      <span className="text-xs leading-none" style={{ color }}>
        ✦
      </span>
      <span className="h-px flex-1 max-w-[90px] opacity-40" style={{ backgroundColor: color }} />
    </div>
  );
}

export function HangingLanterns({
  color = "#D4A853",
  glowColor = "rgba(212, 168, 83, 0.35)",
}: {
  color?: string;
  glowColor?: string;
}) {
  const heights = [48, 76, 64, 42];
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 flex justify-around px-6 opacity-80"
      aria-hidden="true"
    >
      {heights.map((h, i) => (
        <div key={i} className="flex flex-col items-center">
          <div className="w-px opacity-60" style={{ height: `${h}px`, backgroundColor: color }} />
          <svg
            width="24"
            height="34"
            viewBox="0 0 24 34"
            fill="none"
            style={{ filter: `drop-shadow(0 0 10px ${glowColor})` }}
          >
            <path d="M12 2L17 7H7L12 2Z" stroke={color} strokeWidth="1.2" />
            <rect x="6" y="7" width="12" height="17" rx="3" stroke={color} strokeWidth="1.2" />
            <circle cx="12" cy="15.5" r="2.6" fill={color} fillOpacity="0.7" />
            <path d="M9 24L12 31L15 24" stroke={color} strokeWidth="1.2" />
          </svg>
        </div>
      ))}
    </div>
  );
}

export function MughalArchSvg({
  color = "#D4A853",
  opacity = 0.25,
  className = "",
}: {
  color?: string;
  opacity?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 400 520"
      fill="none"
      className={className}
      style={{ opacity }}
      aria-hidden="true"
    >
      <path
        d="M28 500V210C28 135 120 110 200 32C280 110 372 135 372 210V500"
        stroke={color}
        strokeWidth="1.5"
      />
      <path
        d="M44 500V218C44 150 128 128 200 54C272 128 356 150 356 218V500"
        stroke={color}
        strokeWidth="0.9"
        strokeDasharray="4 4"
      />
      <circle cx="200" cy="24" r="5" stroke={color} strokeWidth="1.2" />
    </svg>
  );
}

export function BotanicalSprigSvg({
  color = "#6A1B2E",
  className = "",
  flip = false,
}: {
  color?: string;
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      className={className}
      style={{ transform: flip ? "scale(-1, -1)" : undefined }}
      aria-hidden="true"
    >
      <path
        d="M16 144C42 104 72 64 136 22"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M42 108C26 98 20 82 28 68C42 74 48 92 42 108Z"
        fill={color}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="1"
      />
      <path
        d="M66 84C72 62 90 54 104 60C96 76 80 86 66 84Z"
        fill={color}
        fillOpacity="0.18"
        stroke={color}
        strokeWidth="1"
      />
      <path
        d="M90 58C76 46 74 30 84 20C96 30 98 46 90 58Z"
        fill={color}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="1"
      />
      <path
        d="M112 40C120 26 134 22 146 28C138 40 124 44 112 40Z"
        fill={color}
        fillOpacity="0.16"
        stroke={color}
        strokeWidth="1"
      />
    </svg>
  );
}

export function LotusMandalaSvg({
  color = "#D4A853",
  size = 64,
  className = "",
}: {
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="40" cy="40" r="34" stroke={color} strokeWidth="0.9" strokeDasharray="3 3" opacity="0.6" />
      <path d="M40 10C47 22 47 32 40 40C33 32 33 22 40 10Z" stroke={color} strokeWidth="1.2" fill={color} fillOpacity="0.12" />
      <path d="M40 70C47 58 47 48 40 40C33 48 33 58 40 70Z" stroke={color} strokeWidth="1.2" fill={color} fillOpacity="0.12" />
      <path d="M10 40C22 33 32 33 40 40C32 47 22 47 10 40Z" stroke={color} strokeWidth="1.2" fill={color} fillOpacity="0.12" />
      <path d="M70 40C58 33 48 33 40 40C48 47 58 47 70 40Z" stroke={color} strokeWidth="1.2" fill={color} fillOpacity="0.12" />
      <circle cx="40" cy="40" r="5" fill={color} fillOpacity="0.75" />
    </svg>
  );
}

export function ArtDecoCorners({ color = "#D4A853" }: { color?: string }) {
  return (
    <div className="pointer-events-none absolute inset-4" aria-hidden="true">
      <div className="absolute top-0 left-0 h-8 w-8 border-t-2 border-l-2" style={{ borderColor: color }} />
      <div className="absolute top-2 left-2 h-5 w-5 border-t border-l opacity-60" style={{ borderColor: color }} />
      <div className="absolute top-0 right-0 h-8 w-8 border-t-2 border-r-2" style={{ borderColor: color }} />
      <div className="absolute top-2 right-2 h-5 w-5 border-t border-r opacity-60" style={{ borderColor: color }} />
      <div className="absolute bottom-0 left-0 h-8 w-8 border-b-2 border-l-2" style={{ borderColor: color }} />
      <div className="absolute bottom-2 left-2 h-5 w-5 border-b border-l opacity-60" style={{ borderColor: color }} />
      <div className="absolute bottom-0 right-0 h-8 w-8 border-b-2 border-r-2" style={{ borderColor: color }} />
      <div className="absolute bottom-2 right-2 h-5 w-5 border-b border-r opacity-60" style={{ borderColor: color }} />
    </div>
  );
}

export function LaurelWreathSvg({
  color = "#D4A853",
  size = 56,
  className = "",
}: {
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M24 52C12 44 10 24 22 12" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M40 52C52 44 54 24 42 12" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx="16" cy="36" rx="4" ry="2.2" transform="rotate(-35 16 36)" fill={color} fillOpacity="0.35" />
      <ellipse cx="15" cy="26" rx="4" ry="2.2" transform="rotate(-15 15 26)" fill={color} fillOpacity="0.35" />
      <ellipse cx="48" cy="36" rx="4" ry="2.2" transform="rotate(35 48 36)" fill={color} fillOpacity="0.35" />
      <ellipse cx="49" cy="26" rx="4" ry="2.2" transform="rotate(15 49 26)" fill={color} fillOpacity="0.35" />
      <path d="M26 54L32 49L38 54" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function CelestialStarsSvg({ color = "#F3DC99" }: { color?: string }) {
  return (
    <svg
      viewBox="0 0 360 120"
      fill="none"
      className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-50"
      aria-hidden="true"
    >
      <circle cx="44" cy="32" r="1.5" fill={color} />
      <circle cx="110" cy="20" r="1" fill={color} />
      <circle cx="255" cy="26" r="1.5" fill={color} />
      <circle cx="318" cy="48" r="1.2" fill={color} />
      <path d="M180 14L182 22L190 24L182 26L180 34L178 26L170 24L178 22L180 14Z" fill={color} />
      <path d="M84 54L85.5 59L90.5 60.5L85.5 62L84 67L82.5 62L77.5 60.5L82.5 59L84 54Z" fill={color} opacity="0.7" />
      <path d="M286 58L287.5 63L292.5 64.5L287.5 66L286 71L284.5 66L279.5 64.5L284.5 63L286 58Z" fill={color} opacity="0.7" />
    </svg>
  );
}
