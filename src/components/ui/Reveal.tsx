import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import { ease, viewport } from '../../lib/motion'
import { cn } from '../../lib/format'

/** Revela um bloco ao entrar na viewport. */
export function Reveal({ children, delay = 0, y = 32, className, as = 'div' }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'li' | 'section' }) {
  const reduce = useReducedMotion()
  const M = motion[as]
  return (
    <M
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ duration: reduce ? 0.3 : 1, ease, delay }}
    >
      {children}
    </M>
  )
}

/** Título com entrada palavra a palavra, por máscara. */
export function SplitTitle({ text, className, delay = 0, as = 'h2', immediate = false }: { text: string; className?: string; delay?: number; as?: 'h1' | 'h2' | 'h3'; immediate?: boolean }) {
  const reduce = useReducedMotion()
  const Tag = as
  const lines = text.split('\n')
  let k = 0
  return (
    <Tag className={className} aria-label={text.replace('\n', ' ')}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(' ').map((w, wi) => {
            const i = k++
            return (
              <span key={wi} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={reduce ? { opacity: 0 } : { y: '110%', rotate: 4 }}
                  {...(immediate ? { animate: { y: 0, rotate: 0, opacity: 1 } } : { whileInView: { y: 0, rotate: 0, opacity: 1 }, viewport })}
                  transition={{ duration: 1.1, ease, delay: delay + i * 0.06 }}
                >
                  {w}
                  {wi < line.split(' ').length - 1 ? '\u00A0' : ''}
                </motion.span>
              </span>
            )
          })}
        </span>
      ))}
    </Tag>
  )
}

export function Eyebrow({ children, className, tone = 'dark' }: { children: ReactNode; className?: string; tone?: 'dark' | 'light' }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 text-[13px] font-semibold', tone === 'dark' ? 'text-graphite' : 'text-ice/70', className)}>
      <span className="relative h-2 w-2">
        <span className="absolute inset-0 rounded-full bg-lens" />
        <span className="absolute inset-0 animate-ping rounded-full bg-lens/60 motion-reduce:animate-none" />
      </span>
      {children}
    </span>
  )
}
