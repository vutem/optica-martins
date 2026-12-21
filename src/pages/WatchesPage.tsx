import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { CalendarDays } from 'lucide-react'
import { useMemo, useState } from 'react'
import { FrameRender } from '../components/product/FrameRender'
import { ProductCard } from '../components/product/ProductCard'
import { Button } from '../components/ui/Button'
import { Eyebrow, Reveal, SplitTitle } from '../components/ui/Reveal'
import type { Gender, Product } from '../data/types'
import { brl, cn } from '../lib/format'
import { ease } from '../lib/motion'
import { useRouter } from '../lib/router'
import { useGo } from '../lib/useGo'
import { useShop } from '../store/shop'

const STRAPS: { id: NonNullable<Product['strap']> | null; label: string }[] = [
  { id: null, label: 'Todas as pulseiras' },
  { id: 'aço', label: 'Aço' },
  { id: 'couro', label: 'Couro' },
  { id: 'silicone', label: 'Silicone' },
]
const GENDERS: { id: Gender | null; label: string }[] = [
  { id: null, label: 'Todos' },
  { id: 'masculino', label: 'Masculino' },
  { id: 'feminino', label: 'Feminino' },
  { id: 'unissex', label: 'Unissex' },
]

/** Aba dedicada aos relógios: vitrine própria, com filtros de pulseira e público. */
export function WatchesPage() {
  const { products } = useShop()
  const { navigate } = useRouter()
  const go = useGo()
  const watches = useMemo(() => products.filter((p) => p.category === 'relogios'), [products])
  const [strap, setStrap] = useState<Product['strap'] | null>(null)
  const [gender, setGender] = useState<Gender | null>(null)
  const [sort, setSort] = useState<'relevancia' | 'menor' | 'maior'>('relevancia')
  const hero = watches[0]

  const list = useMemo(() => {
    const out = watches.filter((w) => (!strap || w.strap === strap) && (!gender || w.gender === gender))
    if (sort === 'menor') out.sort((a, b) => a.price - b.price)
    if (sort === 'maior') out.sort((a, b) => b.price - a.price)
    return out
  }, [watches, strap, gender, sort])

  return (
    <div className="bg-ice text-ink">
      {/* abertura */}
      <section className="grain relative overflow-hidden bg-ink pb-20 pt-32 text-ice sm:pt-40">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_75%_45%,rgba(38,156,197,.22),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-site items-center gap-10 px-5 sm:px-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Eyebrow tone="light">Relógios</Eyebrow>
            <SplitTitle as="h1" immediate text={'O tempo, com a\nprecisão do olhar.'} className="mt-6 text-[clamp(40px,5.6vw,80px)] font-bold leading-[1] tracking-tightest [&>span:last-child]:font-light" />
            <p className="mt-6 max-w-[460px] text-[17px] leading-relaxed text-ice/70">
              Uma seleção enxuta de relógios para acompanhar seus óculos: acabamento cuidadoso, ajuste de pulseira na loja e o mesmo atendimento sem pressa.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={() => document.getElementById('vitrine-relogios')?.scrollIntoView({ behavior: 'smooth' })}>Ver relógios</Button>
              <Button size="lg" variant="ghost" className="text-ice" icon={<CalendarDays className="h-4 w-4" />} onClick={() => go('agendar')}>Experimentar na loja</Button>
            </div>
          </div>
          {hero && (
            <motion.button
              onClick={() => navigate({ name: 'product', slug: hero.slug })}
              initial={{ opacity: 0, scale: 0.9, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1.4, ease, delay: 0.3 }}
              className="group relative lg:col-span-6"
              aria-label={`Ver ${hero.name}`}
            >
              <div className="absolute inset-[12%] rounded-full border border-white/10" />
              <div className="absolute inset-[22%] rounded-full border border-lens/30" />
              <FrameRender product={hero} view="angle" className="relative w-full transition-transform duration-1000 ease-lux group-hover:scale-[1.03]" />
              <span className="absolute bottom-[8%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/10 px-4 py-2 text-sm font-medium ring-1 ring-white/15 backdrop-blur-md">
                {hero.name} · {brl(hero.price)}
              </span>
            </motion.button>
          )}
        </div>
      </section>

      {/* vitrine */}
      <section id="vitrine-relogios" className="mx-auto max-w-site scroll-mt-24 px-5 py-20 sm:px-10 sm:py-28">
        <Reveal>
          <h2 className="text-[clamp(30px,3.6vw,48px)] font-bold tracking-tightest">Escolha o seu</h2>
        </Reveal>
        <div className="mt-8 flex flex-col gap-3 border-y border-ink/10 py-4 lg:flex-row lg:items-center">
          <LayoutGroup id="strap">
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="tablist" aria-label="Pulseira">
              {STRAPS.map((s) => (
                <button key={s.label} role="tab" aria-selected={strap === s.id} onClick={() => setStrap(s.id)} className={cn('relative shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors', strap === s.id ? 'text-ice' : 'text-graphite hover:text-ink')}>
                  {strap === s.id && <motion.span layoutId="strap-pill" className="absolute inset-0 rounded-full bg-ink" />}
                  <span className="relative">{s.label}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
          <div className="flex flex-wrap gap-2 lg:ml-auto">
            {GENDERS.map((g) => (
              <button key={g.label} onClick={() => setGender(g.id)} aria-pressed={gender === g.id} className={cn('h-10 rounded-full px-4 text-sm font-semibold transition', gender === g.id ? 'bg-lens text-white' : 'border border-ink/15 hover:border-ink/40')}>
                {g.label}
              </button>
            ))}
            <select id="watch-sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="h-10 rounded-full border border-ink/15 bg-transparent px-4 text-sm font-semibold">
              <option value="relevancia">Relevância</option>
              <option value="menor">Menor preço</option>
              <option value="maior">Maior preço</option>
            </select>
          </div>
        </div>
        <p className="mt-4 text-sm text-graphite" aria-live="polite">{list.length} {list.length === 1 ? 'relógio' : 'relógios'} · <span className="text-mist">Modelos e preços de demonstração.</span></p>
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </AnimatePresence>
        </div>
        {list.length === 0 && <p className="mt-8 text-graphite">Nenhum relógio com essa combinação. Fale com a equipe: podemos buscar o modelo para você.</p>}
      </section>
    </div>
  )
}
