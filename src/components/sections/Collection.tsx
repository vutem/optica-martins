import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Category, Gender, Material, Shape } from '../../data/types'
import { cn } from '../../lib/format'
import { useShop } from '../../store/shop'
import { ProductCard } from '../product/ProductCard'
import { Button } from '../ui/Button'
import { Drawer } from '../ui/Drawer'
import { Eyebrow, SplitTitle } from '../ui/Reveal'

const CATS: { id: Category | null; label: string }[] = [
  { id: null, label: 'Todos' },
  { id: 'grau', label: 'Óculos de grau' },
  { id: 'sol', label: 'Óculos de sol' },
  { id: 'lentes', label: 'Lentes de contato' },
  { id: 'relogios', label: 'Relógios' },
]
const GENDERS: { id: Gender; label: string }[] = [
  { id: 'masculino', label: 'Masculino' },
  { id: 'feminino', label: 'Feminino' },
  { id: 'unissex', label: 'Unissex' },
]
const SHAPES: Shape[] = ['redondo', 'quadrado', 'retangular', 'gatinho', 'aviador', 'hexagonal', 'oval', 'clubmaster']
const MATERIALS: Material[] = ['acetato', 'metal', 'titânio', 'misto']
const PRICES = [
  { id: 'ate-500', label: 'Até R$ 500', test: (p: number) => p <= 500 },
  { id: '500-800', label: 'R$ 500 a R$ 800', test: (p: number) => p > 500 && p <= 800 },
  { id: 'acima-800', label: 'Acima de R$ 800', test: (p: number) => p > 800 },
]
const SORTS = [
  { id: 'relevancia', label: 'Relevância' },
  { id: 'menor', label: 'Menor preço' },
  { id: 'maior', label: 'Maior preço' },
  { id: 'novidades', label: 'Novidades' },
]

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

interface Filters {
  gender: Gender[]
  shape: Shape[]
  material: Material[]
  color: string[]
  price: string[]
  brand: string[]
}
const EMPTY: Filters = { gender: [], shape: [], material: [], color: [], price: [], brand: [] }

export function Collection() {
  const { products, categoryFilter, setCategoryFilter } = useShop()
  const [f, setF] = useState<Filters>(EMPTY)
  const [sort, setSort] = useState('relevancia')
  const [drawer, setDrawer] = useState(false)

  const toggle = <K extends keyof Filters>(k: K, v: Filters[K][number]) =>
    setF((s) => ({ ...s, [k]: (s[k] as string[]).includes(v as string) ? (s[k] as string[]).filter((x) => x !== v) : [...(s[k] as string[]), v] }))

  const scoped = useMemo(() => products.filter((p) => !categoryFilter || p.category === categoryFilter), [products, categoryFilter])
  const colors = useMemo(() => [...new Set(scoped.map((p) => p.colorFamily))], [scoped])
  const brands = useMemo(() => [...new Set(scoped.map((p) => p.brand))], [scoped])

  const list = useMemo(() => {
    const out = scoped.filter(
      (p) =>
        (!f.gender.length || f.gender.includes(p.gender)) &&
        (!f.shape.length || f.shape.includes(p.shape)) &&
        (!f.material.length || f.material.includes(p.material)) &&
        (!f.color.length || f.color.includes(p.colorFamily)) &&
        (!f.brand.length || f.brand.includes(p.brand)) &&
        (!f.price.length || PRICES.filter((r) => f.price.includes(r.id)).some((r) => r.test(p.price))),
    )
    if (sort === 'menor') out.sort((a, b) => a.price - b.price)
    if (sort === 'maior') out.sort((a, b) => b.price - a.price)
    if (sort === 'novidades') out.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew))
    return out
  }, [scoped, f, sort])

  const active = (Object.keys(f) as (keyof Filters)[]).flatMap((k) => (f[k] as string[]).map((v) => ({ k, v })))
  const labelFor = (k: keyof Filters, v: string) => (k === 'price' ? PRICES.find((p) => p.id === v)?.label : cap(v))

  const groups = (
    <>
      <FilterGroup title="Formato" options={SHAPES.filter((s) => scoped.some((p) => p.shape === s)).map((s) => ({ id: s, label: cap(s) }))} selected={f.shape} onToggle={(v) => toggle('shape', v as Shape)} />
      <FilterGroup title="Material" options={MATERIALS.filter((s) => scoped.some((p) => p.material === s)).map((s) => ({ id: s, label: cap(s) }))} selected={f.material} onToggle={(v) => toggle('material', v as Material)} />
      <FilterGroup title="Cor" options={colors.map((c) => ({ id: c, label: cap(c) }))} selected={f.color} onToggle={(v) => toggle('color', v)} />
      <FilterGroup title="Faixa de preço" options={PRICES} selected={f.price} onToggle={(v) => toggle('price', v)} />
      <FilterGroup title="Marca" options={brands.map((b) => ({ id: b, label: b }))} selected={f.brand} onToggle={(v) => toggle('brand', v)} />
    </>
  )

  return (
    <section id="colecao" className="relative bg-[#EDECE7] py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-site px-5 sm:px-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Eyebrow>Coleção</Eyebrow>
            <SplitTitle text={'Encontre sua próxima\nassinatura visual.'} className="mt-5 text-[clamp(36px,5vw,68px)] font-bold leading-[1.02] tracking-tightest" />
          </div>
          <p className="text-[15px] text-graphite lg:col-span-4 lg:text-right">
            Passe o cursor sobre um modelo para ver outra perspectiva.
            <span className="mt-1 block text-xs text-mist">Modelos e preços de demonstração.</span>
          </p>
        </div>

        {/* categorias */}
        <LayoutGroup id="cat">
          <div className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0" role="tablist" aria-label="Categoria">
            {CATS.map((c) => {
              const on = categoryFilter === c.id
              return (
                <button
                  key={c.label}
                  role="tab"
                  aria-selected={on}
                  onClick={() => {
                    setCategoryFilter(c.id)
                    setF(EMPTY)
                  }}
                  className={cn('relative shrink-0 rounded-full px-5 py-3 text-sm font-semibold transition-colors', on ? 'text-ice' : 'text-graphite hover:text-ink')}
                >
                  {on && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <span className="relative">{c.label}</span>
                </button>
              )
            })}
          </div>
        </LayoutGroup>

        {/* barra de filtros */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-y border-ink/10 py-4">
          {GENDERS.map((g) => (
            <Chip key={g.id} on={f.gender.includes(g.id)} onClick={() => toggle('gender', g.id)}>{g.label}</Chip>
          ))}
          <span className="mx-1 hidden h-6 w-px bg-ink/10 lg:block" />
          <div className="hidden flex-wrap gap-2 lg:flex">
            <Popover label="Formato" count={f.shape.length}>
              <FilterGroup title="" options={SHAPES.filter((s) => scoped.some((p) => p.shape === s)).map((s) => ({ id: s, label: cap(s) }))} selected={f.shape} onToggle={(v) => toggle('shape', v as Shape)} />
            </Popover>
            <Popover label="Material" count={f.material.length}>
              <FilterGroup title="" options={MATERIALS.filter((s) => scoped.some((p) => p.material === s)).map((s) => ({ id: s, label: cap(s) }))} selected={f.material} onToggle={(v) => toggle('material', v as Material)} />
            </Popover>
            <Popover label="Cor" count={f.color.length}>
              <FilterGroup title="" options={colors.map((c) => ({ id: c, label: cap(c) }))} selected={f.color} onToggle={(v) => toggle('color', v)} />
            </Popover>
            <Popover label="Preço" count={f.price.length}>
              <FilterGroup title="" options={PRICES} selected={f.price} onToggle={(v) => toggle('price', v)} />
            </Popover>
            <Popover label="Marca" count={f.brand.length}>
              <FilterGroup title="" options={brands.map((b) => ({ id: b, label: b }))} selected={f.brand} onToggle={(v) => toggle('brand', v)} />
            </Popover>
          </div>
          <button onClick={() => setDrawer(true)} className="flex h-10 items-center gap-2 rounded-full border border-ink/15 px-4 text-sm font-semibold lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filtros {active.length > 0 && `(${active.length})`}
          </button>
          <label className="ml-auto flex items-center gap-2 text-sm text-graphite">
            <span className="hidden sm:inline">Ordenar</span>
            <span className="relative">
              <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className="h-10 appearance-none rounded-full border border-ink/15 bg-transparent pl-4 pr-9 text-sm font-semibold text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-lens">
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" />
            </span>
          </label>
        </div>

        <div className="mt-4 flex min-h-[32px] flex-wrap items-center gap-2 text-sm">
          <span className="text-graphite" aria-live="polite">{list.length} {list.length === 1 ? 'modelo' : 'modelos'}</span>
          {active.map(({ k, v }) => (
            <button key={k + v} onClick={() => toggle(k, v as never)} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[13px] font-medium ring-1 ring-ink/10 hover:ring-ink/30">
              {labelFor(k, v)} <X className="h-3.5 w-3.5" />
            </button>
          ))}
          {active.length > 0 && (
            <button onClick={() => setF(EMPTY)} className="text-[13px] font-semibold text-lens hover:underline">Limpar filtros</button>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </AnimatePresence>
        </div>
        {list.length === 0 && (
          <div className="mt-6 rounded-[24px] border border-dashed border-ink/15 p-12 text-center">
            <p className="text-lg font-semibold">Nenhum modelo com essa combinação.</p>
            <p className="mt-2 text-graphite">Tente remover um filtro ou fale com a equipe: podemos buscar o modelo para você.</p>
            <Button variant="dark" className="mt-6" onClick={() => setF(EMPTY)}>Limpar filtros</Button>
          </div>
        )}
      </div>

      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Filtros" footer={
        <div className="flex gap-3">
          <Button variant="outline" icon={false} className="flex-1" onClick={() => setF(EMPTY)}>Limpar</Button>
          <Button variant="dark" icon={false} className="flex-1" onClick={() => setDrawer(false)}>Ver {list.length} {list.length === 1 ? 'modelo' : 'modelos'}</Button>
        </div>
      }>
        <div className="space-y-8">{groups}</div>
      </Drawer>
    </section>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={cn('h-10 rounded-full px-4 text-sm font-semibold transition-all duration-300', on ? 'bg-lens text-white' : 'border border-ink/15 text-ink hover:border-ink/40')}>
      {children}
    </button>
  )
}

function FilterGroup({ title, options, selected, onToggle }: { title: string; options: { id: string; label: string }[]; selected: string[]; onToggle: (id: string) => void }) {
  return (
    <fieldset>
      {title && <legend className="mb-3 text-sm font-bold">{title}</legend>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o.id} on={selected.includes(o.id)} onClick={() => onToggle(o.id)}>{o.label}</Chip>
        ))}
      </div>
    </fieldset>
  )
}

function Popover({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const c = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('mousedown', c)
    addEventListener('keydown', k)
    return () => {
      removeEventListener('mousedown', c)
      removeEventListener('keydown', k)
    }
  }, [open])
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className={cn('flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition', count ? 'border-lens text-lens' : 'border-ink/15 hover:border-ink/40')}>
        {label} {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-lens px-1 text-[11px] text-white">{count}</span>}
        <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.25 }} className="absolute left-0 top-12 z-30 w-[320px] rounded-[20px] bg-white p-5 shadow-[0_30px_80px_-30px_rgba(17,18,20,0.4)] ring-1 ring-ink/5">
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
