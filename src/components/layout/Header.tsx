import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowRight, CalendarDays, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { useState } from 'react'
import type { Category } from '../../data/types'
import { cn } from '../../lib/format'
import { ease } from '../../lib/motion'
import { useRouter } from '../../lib/router'
import { useGo } from '../../lib/useGo'
import { useShop } from '../../store/shop'
import { Button, IconButton } from '../ui/Button'
import { Logo } from '../ui/Logo'
import { site } from '../../config/site'

export const NAV: { label: string; section: string; category?: Category | null }[] = [
  { label: 'Início', section: 'inicio' },
  { label: 'Óculos de grau', section: 'colecao', category: 'grau' },
  { label: 'Óculos de sol', section: 'colecao', category: 'sol' },
  { label: 'Lentes de contato', section: 'colecao', category: 'lentes' },
  { label: 'Relógios', section: 'relogios' },
  { label: 'Marcas', section: 'marcas' },
  { label: 'Sobre nós', section: 'essencia' },
  { label: 'Contato', section: 'contato' },
]

export function Header() {
  const { route } = useRouter()
  const { cart, favorites, openPanel, panel, categoryFilter } = useShop()
  const go = useGo()
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const solid = scrolled || route.name !== 'home'

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 40)
    setHidden(y > 600 && y > prev + 4 && panel === null)
    if (y < prev - 4) setHidden(false)
  })

  const count = cart.reduce((s, i) => s + i.qty, 0)
  const isActive = (n: (typeof NAV)[number]) =>
    (n.section === 'relogios' && route.name === 'watches') ||
    route.name === 'home' && (n.category ? route.section === 'colecao' && categoryFilter === n.category : route.section === n.section || (!route.section && n.section === 'inicio'))

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.7, ease }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"
      >
        <div
          className={cn(
            'mx-auto flex h-16 max-w-site items-center gap-4 rounded-full pl-5 pr-2 text-ice transition-all duration-700 ease-lux sm:pl-6',
            solid ? 'bg-ink/80 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.6)] ring-1 ring-white/10 backdrop-blur-xl' : 'bg-transparent',
          )}
        >
          <a href="#inicio" onClick={(e) => { e.preventDefault(); go('inicio') }} aria-label={`${site.name}, início`} className="shrink-0">
            <Logo />
          </a>

          <nav aria-label="Principal" className="mx-auto hidden xl:block">
            <ul className="flex items-center gap-0.5">
              {NAV.filter((n) => n.section !== 'inicio').map((n) => (
                <li key={n.label}>
                  <button
                    onClick={() => go(n.section, n.category ?? (n.section === 'colecao' ? null : undefined))}
                    className={cn('group relative rounded-full px-3 py-2 text-[13.5px] font-medium transition-colors', isActive(n) ? 'text-white' : 'text-ice/70 hover:text-white')}
                  >
                    {n.label}
                    <span className={cn('absolute inset-x-3 -bottom-0.5 h-px origin-left bg-lens transition-transform duration-500 ease-lux', isActive(n) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100')} />
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-0.5 xl:ml-0">
            <IconButton label="Pesquisar" onClick={() => openPanel('search')}><Search className="h-[19px] w-[19px]" /></IconButton>
            <IconButton label="Minha conta" onClick={() => openPanel('account')} className="hidden sm:grid"><User className="h-[19px] w-[19px]" /></IconButton>
            <IconButton label="Favoritos" badge={favorites.length} onClick={() => openPanel('favorites')} className="hidden sm:grid"><Heart className="h-[19px] w-[19px]" /></IconButton>
            <IconButton label="Sacola" badge={count} onClick={() => openPanel('cart')}><ShoppingBag className="h-[19px] w-[19px]" /></IconButton>
            <Button size="sm" className="ml-2 hidden md:inline-flex" icon={<CalendarDays className="h-4 w-4" />} onClick={() => go('agendar')}>
              Agendar avaliação
            </Button>
            <IconButton label="Abrir menu" className="xl:hidden" onClick={() => openPanel('menu')}><Menu className="h-5 w-5" /></IconButton>
          </div>
        </div>
      </motion.header>
      <MobileMenu />
    </>
  )
}

function MobileMenu() {
  const { panel, openPanel, favorites, cart } = useShop()
  const go = useGo()
  const open = panel === 'menu'
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex flex-col bg-ink text-ice"
          initial={{ clipPath: 'circle(0% at calc(100% - 44px) 44px)' }}
          animate={{ clipPath: 'circle(150% at calc(100% - 44px) 44px)' }}
          exit={{ clipPath: 'circle(0% at calc(100% - 44px) 44px)' }}
          transition={{ duration: 0.8, ease }}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <RefractionBg />
          <div className="relative flex h-[88px] items-center justify-between px-6">
            <Logo />
            <button onClick={() => openPanel(null)} aria-label="Fechar menu" className="grid h-12 w-12 place-items-center rounded-full border border-white/15">
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="relative flex-1 overflow-y-auto px-6 pt-4" aria-label="Menu móvel">
            <ul>
              {NAV.map((n, i) => (
                <motion.li key={n.label} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.05, duration: 0.7, ease }} className="border-b border-white/10">
                  <button onClick={() => go(n.section, n.category ?? (n.section === 'colecao' ? null : undefined))} className="flex w-full items-center justify-between py-4 text-left text-[28px] font-semibold tracking-tight">
                    {n.label}
                    <ArrowRight className="h-5 w-5 text-ice/40" />
                  </button>
                </motion.li>
              ))}
            </ul>
            <div className="mt-6 grid grid-cols-3 gap-2 pb-6">
              {[
                { l: 'Conta', icon: User, p: 'account' as const },
                { l: `Favoritos (${favorites.length})`, icon: Heart, p: 'favorites' as const },
                { l: `Sacola (${cart.reduce((s, i) => s + i.qty, 0)})`, icon: ShoppingBag, p: 'cart' as const },
              ].map((b) => (
                <button key={b.l} onClick={() => openPanel(b.p)} className="flex flex-col items-center gap-2 rounded-2xl bg-white/5 px-2 py-4 text-xs font-medium ring-1 ring-white/10">
                  <b.icon className="h-5 w-5" />
                  {b.l}
                </button>
              ))}
            </div>
          </nav>
          <div className="relative p-6 pt-0">
            <Button size="lg" className="w-full" icon={<CalendarDays className="h-4 w-4" />} onClick={() => go('agendar')}>
              Agendar avaliação
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Anéis de refração usados como textura de fundo. */
export function RefractionBg({ className }: { className?: string }) {
  return (
    <svg className={cn('pointer-events-none absolute inset-0 h-full w-full opacity-60', className)} viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id="rbg" cx="0.8" cy="0.15" r="0.7">
          <stop offset="0" stopColor="#269CC5" stopOpacity="0.35" />
          <stop offset="1" stopColor="#269CC5" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="800" fill="url(#rbg)" />
      {[120, 190, 260, 330, 400].map((r) => (
        <circle key={r} cx="680" cy="120" r={r} fill="none" stroke="#F5F4F0" strokeOpacity={0.07} />
      ))}
    </svg>
  )
}
