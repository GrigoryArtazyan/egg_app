"use client";

import Link from "next/link";
import { ShoppingBasket } from "lucide-react";
import { motion } from "framer-motion";
import { Ticker, tap, tapTransition } from "@/lib/motion";

type Props = {
  subtitle: string;
  total: number;
  href?: string;
  label: string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  showIcon?: boolean;
  innerClassName?: string;
};

export function StickyBar({
  subtitle,
  total,
  href,
  label,
  disabled,
  onClick,
  className,
  showIcon = true,
  innerClassName = "max-w-5xl",
}: Props) {
  const btnClass =
    "inline-flex items-center gap-2 rounded-xl bg-orange px-6 py-3 font-bold whitespace-nowrap text-white transition-colors duration-150 ease-out hover:bg-orange-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-soft";

  const icon = showIcon ? <ShoppingBasket className="h-5 w-5" /> : null;

  return (
    <div className={`shrink-0 border-t-2 border-ink bg-shell ${className ?? "fixed inset-x-0 bottom-0 z-50"}`}>
      <div className={`mx-auto flex ${innerClassName} items-center justify-between gap-4 px-5 py-4 sm:px-8`}>
        <div className="min-w-0">
          <p className="text-sm text-ink-soft">{subtitle}</p>
          <p className="font-display text-2xl leading-tight">
            $<Ticker value={total} />
          </p>
        </div>
        {href && !disabled ? (
          <motion.div whileTap={tap} transition={tapTransition} className="inline-flex">
            <Link href={href} className={btnClass}>
              {icon}
              {label}
            </Link>
          </motion.div>
        ) : (
          <motion.button
            type="button"
            className={btnClass}
            disabled={disabled}
            onClick={onClick}
            whileTap={disabled ? undefined : tap}
            transition={tapTransition}
          >
            {icon}
            {label}
          </motion.button>
        )}
      </div>
    </div>
  );
}