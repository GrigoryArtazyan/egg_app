'use client'

import React, { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

/** A strong ease-out for anything entering, leaving or changing state. */
export const EASE = [0.23, 1, 0.32, 1] as const

/** Press feedback for buttons: a quick, small squeeze. */
export const tap = { scale: 0.97 }
export const tapTransition = { duration: 0.12, ease: EASE }

/**
 * A number that rolls up when it grows and down when it shrinks, so a
 * change in quantity or total is noticed without stealing attention.
 */
export function Ticker({ value, className = '' }: { value: number | string; className?: string }) {
  const prev = useRef(value)
  const dir = Number(value) >= Number(prev.current) ? 1 : -1
  useEffect(() => {
    prev.current = value
  }, [value])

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
  )
}

/** The filled centre of a selected radio, growing in when chosen. */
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
  )
}
