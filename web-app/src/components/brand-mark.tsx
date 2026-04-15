import * as React from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  tone?: "light" | "dark";
};

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <div className={cn("relative shrink-0", className)}>
      <Image
        src="/logo.png"
        alt="GateLink"
        width={32}
        height={32}
        className="w-full h-full object-contain"
        priority
      />
    </div>
  );
}
