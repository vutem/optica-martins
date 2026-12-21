import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { ease } from '../../lib/motion'
import { cn } from '../../lib/format'

export function Drawer({ open, onClose, title, children, footer, side = 'right', className }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; side?: 'right' | 'top'; className?: string }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div className="absolute inset-0 bg-ink/50 backdrop-blur-[6px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            className={cn(
              'absolute flex flex-col bg-ice text-ink shadow-2xl',
              side === 'right' ? 'bottom-0 right-0 top-0 w-full max-w-[460px] sm:rounded-l-[28px]' : 'left-0 right-0 top-0 max-h-[88vh] rounded-b-[28px]',
              className,
            )}
            initial={side === 'right' ? { x: '100%' } : { y: '-100%' }}
            animate={side === 'right' ? { x: 0 } : { y: 0 }}
            exit={side === 'right' ? { x: '100%' } : { y: '-100%' }}
            transition={{ duration: 0.65, ease }}
          >
            <header className="flex items-center justify-between px-6 pb-4 pt-6 sm:px-8">
              <h2 className="text-xl font-bold tracking-tight">{title}</h2>
              <button onClick={onClose} aria-label="Fechar" className="grid h-11 w-11 place-items-center rounded-full border border-ink/10 transition hover:rotate-90 hover:border-ink/30">
                <X className="h-5 w-5" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-6 pb-6 sm:px-8">{children}</div>
            {footer && <div className="border-t border-ink/10 px-6 py-5 sm:px-8">{footer}</div>}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
