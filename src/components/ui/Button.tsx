import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/format'

type Variant = 'primary' | 'light' | 'ghost' | 'dark' | 'outline'

const styles: Record<Variant, string> = {
  primary: 'bg-lens text-white shadow-[0_10px_30px_-10px_rgba(38,156,197,0.7)] hover:bg-lens-dark',
  light: 'bg-ice text-ink hover:bg-white',
  dark: 'bg-ink text-ice hover:bg-ink-700',
  ghost: 'text-current border border-current/25 hover:border-current/60 backdrop-blur-sm',
  outline: 'border border-ink/15 text-ink hover:border-ink/40 bg-white/40',
}

interface Props extends Omit<ComponentProps<typeof motion.button>, 'children'> {
  variant?: Variant
  icon?: ReactNode | false
  children: ReactNode
  size?: 'md' | 'lg' | 'sm'
}

/** Botão com microinteração magnética sutil (desligada em movimento reduzido). */
export function Button({ variant = 'primary', icon, children, className, size = 'md', ...rest }: Props) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 18 })
  const sy = useSpring(y, { stiffness: 220, damping: 18 })

  return (
    <motion.button
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * 0.18)
        y.set((e.clientY - r.top - r.height / 2) * 0.25)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
      whileTap={{ scale: 0.97 }}
      className={cn(
        'group relative inline-flex select-none items-center justify-center gap-2.5 overflow-hidden rounded-full font-semibold tracking-[-0.01em] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lens disabled:pointer-events-none disabled:opacity-40',
        size === 'lg' && 'h-14 px-7 text-[15px]',
        size === 'md' && 'h-12 px-6 text-sm',
        size === 'sm' && 'h-10 px-4 text-[13px]',
        styles[variant],
        className,
      )}
      {...rest}
    >
      <span className="relative z-10">{children}</span>
      {icon !== false && (
        <span className="relative z-10 grid h-6 w-6 place-items-center overflow-hidden">
          {icon ?? (
            <>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-lux group-hover:-translate-y-6 group-hover:translate-x-6" />
              <ArrowUpRight className="absolute h-4 w-4 -translate-x-6 translate-y-6 transition-transform duration-500 ease-lux group-hover:translate-x-0 group-hover:translate-y-0" />
            </>
          )}
        </span>
      )}
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-lux group-hover:translate-x-full" />
    </motion.button>
  )
}

export function IconButton({ label, children, className, badge, ...rest }: ComponentProps<'button'> & { label: string; badge?: number }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        'relative grid h-11 w-11 place-items-center rounded-full transition-colors duration-300 hover:bg-current/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lens',
        className,
      )}
      {...rest}
    >
      {children}
      {!!badge && (
        <span className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-lens px-1 text-[10px] font-bold text-white">{badge}</span>
      )}
    </button>
  )
}
