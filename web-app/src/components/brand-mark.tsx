import * as React from "react";

import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  tone?: "light" | "dark";
};

export function BrandMark({ className, tone = "dark" }: BrandMarkProps) {
  const stroke = tone === "light" ? "#f8fafc" : "#e2e8f0";
  const accent = tone === "light" ? "#60a5fa" : "#38bdf8";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className={cn("shrink-0", className)}
      fill="none"
    >
      <defs>
        <linearGradient id="policy-gate-mark" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor={accent} />
          <stop offset="1" stopColor="#a3e635" />
        </linearGradient>
      </defs>
      <path
        d="M32 6 52 17.5v23L32 58 12 40.5v-23L32 6Z"
        stroke="url(#policy-gate-mark)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M24 22.5v19m16-19v19M23 22.5h18M23 41.5h18"
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="4.5" fill={accent} />
    </svg>
  );
}
