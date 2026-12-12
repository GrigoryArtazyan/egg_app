"use client";

import { motion } from "framer-motion";
import { EggIcon } from "@/components/EggIcon";
import { EASE } from "@/lib/motion";

type LoadingEggProps = {
  message?: string;
  className?: string;
  compact?: boolean;
};

/** Farm-themed loader: gentle bob, soft pulse, staggered dots. */
export function LoadingEgg({
  message = "Loading",
  className = "",
  compact = false,
}: LoadingEggProps) {
  const eggClass = compact ? "h-11 w-auto" : "h-14 w-auto";
  const pad = compact ? "gap-3 py-8" : "gap-4 py-12";

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`flex flex-col items-center justify-center text-center ${pad} ${className}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
    >
      <div className={`relative flex items-center justify-center ${compact ? "h-14 w-14" : "h-20 w-20"}`}>
        <motion.span
          className="absolute inset-0 rounded-full bg-yolk/40"
          animate={{ scale: [0.88, 1.1, 0.88], opacity: [0.45, 0.12, 0.45] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden
        />
        <motion.span
          className="absolute bottom-1 h-1.5 w-10 rounded-full bg-ink/10"
          animate={{ scaleX: [0.65, 1, 0.65], opacity: [0.35, 0.2, 0.35] }}
          transition={{ duration: 1.35, repeat: Infinity, ease: EASE }}
          aria-hidden
        />
        <motion.div
          animate={{
            y: [0, -8, 0],
            rotate: [0, -5, 5, 0],
          }}
          transition={{ duration: 1.4, repeat: Infinity, ease: EASE }}
          className="relative z-10"
        >
          <EggIcon className={`${eggClass} drop-shadow-[0_3px_6px_rgba(154,92,51,0.25)]`} />
        </motion.div>
      </div>
      <p className="text-sm font-semibold tracking-wide text-ink-soft">
        {message}
        <span className="inline-flex w-[1.35em] justify-start" aria-hidden>
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              animate={{ opacity: [0.2, 1, 0.2], y: [0, -1, 0] }}
              transition={{
                duration: 1.05,
                repeat: Infinity,
                delay: i * 0.16,
                ease: EASE,
              }}
            >
              .
            </motion.span>
          ))}
        </span>
      </p>
    </motion.div>
  );
}