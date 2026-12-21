import type { Variants, Transition } from 'framer-motion'

export const ease = [0.22, 1, 0.36, 1] as const
export const lux: Transition = { duration: 0.9, ease }

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { ...lux, delay: i * 0.08 } }),
}

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}

export const viewport = { once: true, margin: '-12% 0px -12% 0px' } as const
