"use client";

import Link from "next/link";
import { ReceiptText } from "lucide-react";
import { motion } from "framer-motion";
import { EggIcon } from "@/components/EggIcon";
import { tap, tapTransition } from "@/lib/motion";

export function Header() {
  return (
    <header className="mx-auto flex max-w-5xl items-center gap-3 px-5 pt-6 sm:px-8">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange">
        <EggIcon className="h-6 w-auto" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-xl leading-tight tracking-wide text-ink">Abbotsford Farm Fresh Eggs</p>
        <p className="text-sm text-ink-soft">Free-range · Veggie fed · Pre-order now</p>
      </div>
      <motion.div whileTap={tap} transition={tapTransition} className="inline-flex shrink-0">
        <Link
          href="/orders"
          aria-label="Your orders"
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-paper px-2.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-shell sm:px-3"
        >
          <ReceiptText className="h-4 w-4" />
          <span className="hidden sm:inline">Your orders</span>
        </Link>
      </motion.div>
    </header>
  );
}