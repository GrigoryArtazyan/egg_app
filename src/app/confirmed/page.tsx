"use client";

import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { EASE, riseTransition, riseVariants, staggerContainer, tap, tapTransition } from "@/lib/motion";

type LastOrder = {
  order_id: string;
  summary: string;
  total_eggs: number;
  total_price: number;
  pickup_date: string;
  location_name: string;
  location_time: string;
  phone?: string;
};

export default function ConfirmedPage() {
  const [order, setOrder] = useState<LastOrder | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("egg-last-order");
      if (raw) setOrder(JSON.parse(raw) as LastOrder);
    } catch {
      /* ignore */
    }
  }, []);

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16 text-center">
        <p>No recent order on this device.</p>
        <Link href="/" className="mt-4 inline-block underline">
          Back to shop
        </Link>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen flex-col bg-cream font-sans text-ink">
        <motion.div
          initial="hidden"
          animate="shown"
          variants={staggerContainer}
          className="mx-auto flex min-h-0 flex-1 max-w-xl flex-col items-center justify-center overflow-y-auto px-6 text-center"
        >
          <motion.div
            variants={{ hidden: { opacity: 0, scale: 0.96 }, shown: { opacity: 1, scale: 1 } }}
            transition={{ duration: 0.25, ease: EASE }}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-leaf text-white"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <motion.path
                d="M5 12.5l4.5 4.5L19 7.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.28, delay: 0.15, ease: EASE }}
              />
            </svg>
          </motion.div>
          <motion.h1 variants={riseVariants} transition={riseTransition} className="font-display mt-5 text-[34px] leading-tight">
            Your eggs are reserved
          </motion.h1>
          <motion.p variants={riseVariants} transition={riseTransition} className="mt-3 max-w-sm text-lg text-ink-soft">
            {order.summary} ({order.total_eggs} eggs) will be waiting for you on{" "}
            <strong>{order.pickup_date}</strong> at <strong>{order.location_time}</strong>,{" "}
            <strong>{order.location_name}</strong>. Pay ${order.total_price} at pickup.
          </motion.p>
          {order.phone && (
            <motion.p variants={riseVariants} transition={riseTransition} className="mt-4 text-sm text-ink-soft">
              Confirmation sent to {order.phone}
            </motion.p>
          )}
          <motion.p variants={riseVariants} transition={riseTransition} className="mt-2 text-sm text-ink-soft">
            Order #{order.order_id}
          </motion.p>
        </motion.div>
        <div className="border-t-2 border-ink bg-shell px-5 py-4">
          <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
            <motion.div whileTap={tap} transition={tapTransition}>
              <Link
                href="/"
                className="block rounded-xl border-2 border-ink py-3 text-center font-bold hover:bg-cream"
              >
                Back to shop
              </Link>
            </motion.div>
            <motion.div whileTap={tap} transition={tapTransition}>
              <Link
                href={`/orders/${order.order_id}`}
                className="block rounded-xl bg-ink py-3 text-center font-bold text-cream hover:bg-ink/90"
              >
                View order
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}