import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ease } from '../../lib/motion'

/** Abertura: dois anéis (as lentes) se alinham enquanto a imagem principal carrega. */
export function Loader({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const reduce = useReducedMotion()
  const [pct, setPct] = useState(0)
  const [show, setShow] = useState(true)

  useEffect(() => {
    const start = performance.now()
    const min = reduce ? 200 : 1500
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / min)
      const target = ready ? p : Math.min(p, 0.86)
      setPct((c) => Math.max(c, Math.round(target * 100)))
      if (ready && p >= 1) {
        setShow(false)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [ready, reduce])

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] grid place-items-center bg-ink text-ice"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 1, ease }}
          aria-live="polite"
          aria-label="Carregando"
        >
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 120 70" className="w-40" aria-hidden>
              <motion.circle cx="44" cy="35" r="28" fill="none" stroke="#F5F4F0" strokeWidth="1.2" initial={{ x: -26, pathLength: 0 }} animate={{ x: 0, pathLength: 1 }} transition={{ duration: 1.3, ease }} />
              <motion.circle cx="76" cy="35" r="28" fill="none" stroke="#269CC5" strokeWidth="1.2" initial={{ x: 26, pathLength: 0 }} animate={{ x: 0, pathLength: 1 }} transition={{ duration: 1.3, ease, delay: 0.1 }} />
            </svg>
            <div className="mt-8 overflow-hidden">
              <motion.p className="text-[11px] font-semibold tracking-[0.5em] text-ice/70" initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.9, ease, delay: 0.3 }}>
                ÓPTICA MARTINS
              </motion.p>
            </div>
            <div className="mt-6 h-px w-40 overflow-hidden bg-white/10">
              <div className="h-full bg-lens transition-[width] duration-200" style={{ width: `${pct}%` }} />
            </div>
            <span className="mt-3 text-xs tabular-nums text-ice/40">{pct}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
