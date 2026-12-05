"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const MAX_STACK = 3;

/** Pack hero with stacked card shadow when qty &gt; 1 (CSS version of MP PackPhoto). */
export function PackPhoto({ src, alt, qty }: { src: string; alt: string; qty: number }) {
  const prev = useRef(qty);
  const [nudge, setNudge] = useState<"up" | "down" | null>(null);
  const stacked = Math.min(Math.max(qty - 1, 0), MAX_STACK);

  useEffect(() => {
    if (qty > prev.current) setNudge("up");
    else if (qty < prev.current) setNudge("down");
    prev.current = qty;
    const t = window.setTimeout(() => setNudge(null), 300);
    return () => window.clearTimeout(t);
  }, [qty]);

  return (
    <div className="relative isolate my-4 pt-4 pr-4 sm:my-6">
      {Array.from({ length: MAX_STACK }).map((_, i) => {
        const depth = MAX_STACK - i;
        const shown = depth <= stacked;
        return (
          <div
            key={depth}
            aria-hidden
            className="absolute top-4 right-4 bottom-0 left-0 rounded-xl border-2 border-ink bg-yolk-soft transition-all duration-200 ease-out"
            style={{
              opacity: shown ? 1 : 0,
              transform: shown ? `translate(${depth * 5}px, ${depth * -5}px)` : "none",
            }}
          />
        );
      })}
      <div
        className={`relative overflow-hidden rounded-xl border-2 transition-all duration-150 ease-out ${
          qty > 0 ? "border-ink" : "border-transparent"
        } ${nudge === "up" ? "-translate-y-2" : nudge === "down" ? "translate-y-0.5" : ""}`}
      >
        <Image src={src} alt={alt} width={640} height={400} className="aspect-[16/10] w-full object-cover" />
      </div>
    </div>
  );
}