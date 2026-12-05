"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { EASE } from "@/lib/motion";

const MAX_STACK = 3;

/** Pack hero: stacked shadow, hop, and shine flash on add (Compare And Order). */
export function PackPhoto({ src, alt, qty }: { src: string; alt: string; qty: number }) {
  const prev = useRef(qty);
  const [flash, setFlash] = useState(0);
  const hop = useAnimationControls();

  useEffect(() => {
    if (qty > prev.current) {
      setFlash((f) => f + 1);
      hop.start({ y: [0, -8, 0], transition: { duration: 0.3, ease: EASE } });
    } else if (qty < prev.current) {
      hop.start({ y: [0, 3, 0], transition: { duration: 0.2, ease: EASE } });
    }
    prev.current = qty;
  }, [qty, hop]);

  const stacked = Math.min(Math.max(qty - 1, 0), MAX_STACK);

  return (
    <div className="relative isolate my-4 pt-4 pr-4 sm:my-6">
      {Array.from({ length: MAX_STACK }).map((_, i) => {
        const depth = MAX_STACK - i;
        const shown = depth <= stacked;
        return (
          <motion.div
            key={depth}
            aria-hidden
            initial={false}
            animate={{ opacity: shown ? 1 : 0, x: shown ? depth * 5 : 0, y: shown ? depth * -5 : 0 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="absolute top-4 right-4 bottom-0 left-0 rounded-xl border-2 border-ink bg-yolk-soft"
          />
        );
      })}

      <motion.div
        animate={hop}
        className={`relative overflow-hidden rounded-xl border-2 transition-colors duration-150 ease-out ${
          qty > 0 ? "border-ink" : "border-transparent"
        }`}
      >
        <Image src={src} alt={alt} width={640} height={400} className="aspect-[16/10] w-full object-cover" />
        <AnimatePresence>
          {flash > 0 && (
            <motion.div
              key={flash}
              aria-hidden
              initial={{ x: "-110%", opacity: 1 }}
              animate={{ x: "110%", opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="pointer-events-none absolute inset-y-0 -left-1/4 w-1/2 skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/60 to-transparent"
            />
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}