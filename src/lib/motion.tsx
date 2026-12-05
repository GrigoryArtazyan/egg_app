"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

/** Strong ease-out for entering, leaving, or state changes (Magic Patterns shared/motion). */
export const EASE = [0.23, 1, 0.32, 1] as const;

/** Press feedback for buttons. */
export const tap = { scale: 0.97 };
export const tapTransition = { duration: 0.12, ease: EASE };

export const riseVariants = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0 },
};
export const riseTransition = { duration: 0.25, ease: EASE };

export const staggerContainer = {
  shown: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
};

/** Quantity or total ticks up/down when the value changes. */
export function Ticker({ value, className = "" }: { value: number | string; className?: string }) {
  const prev = useRef(value);
  const dir = Number(value) >= Number(prev.current) ? 1 : -1;
  useEffect(() => {
    prev.current = value;
  }, [value]);

  return (
    <span className={`relative inline-flex overflow-hidden align-bottom ${className}`}>
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.span
          key={String(value)}
          custom={dir}
          variants={{
            enter: (d: number) => ({ y: d * 14, opacity: 0 }),
            center: { y: 0, opacity: 1 },
            exit: (d: number) => ({ y: d * -14, opacity: 0 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.2, ease: EASE }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Filled centre of a selected radio option. */
export function RadioDot({ on, className }: { on: boolean; className: string }) {
  return (
    <AnimatePresence initial={false}>
      {on && (
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ duration: 0.16, ease: EASE }}
          className={className}
        />
      )}
    </AnimatePresence>
  );
}