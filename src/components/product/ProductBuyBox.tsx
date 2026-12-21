import { motion, AnimatePresence } from 'framer-motion'
import { Check, Heart, MessageCircle, ShoppingBag, Truck } from 'lucide-react'
import { useState } from 'react'
import { contactChannelLabel, site, whatsappLink } from '../../config/site'
import type { Product } from '../../data/types'
import { brl, cn, installments } from '../../lib/format'
import { ease } from '../../lib/motion'
import { useShop } from '../../store/shop'
import { Button } from '../ui/Button'
import { AVAIL } from './ProductCard'
import { FrameRender, studioBg, type View } from './FrameRender'

const LENS_OPTIONS: Record<Product['category'], { id: string; label: string; note: string; add: number }[]> = {
  grau: [
    { id: 'armacao', label: 'Somente armação', note: 'Lentes orçadas na loja', add: 0 },
    { id: 'grau', label: 'Com lentes de grau', note: 'Orçamento conforme sua receita', add: 0 },
  ],
  sol: [
    { id: 'original', label: 'Lentes originais', note: 'Proteção UV400', add: 0 },
    { id: 'grau-solar', label: 'Lentes solares com grau', note: 'Orçamento conforme sua receita', add: 0 },
  ],
  lentes: [{ id: 'receita', label: 'Mediante prescrição', note: 'Apresente sua receita na loja', add: 0 }],
  relogios: [
    { id: 'padrao', label: 'Relógio', note: 'Ajuste de pulseira incluso', add: 0 },
    { id: 'presente', label: 'Embalagem para presente', note: 'Sem custo adicional', add: 0 },
  ],
}

const VIEWS: { id: View; label: string }[] = [
  { id: 'front', label: 'Frente' },
  { id: 'angle', label: 'Perspectiva' },
  { id: 'detail', label: 'Detalhe' },
]

export function ProductBuyBox({ product, compact = false, onAdded, onDetails }: { product: Product; compact?: boolean; onAdded?: () => void; onDetails?: () => void }) {
  const { addToCart, toggleFavorite, isFavorite } = useShop()
  const [vi, setVi] = useState(0)
  const [size, setSize] = useState(product.sizes[Math.floor(product.sizes.length / 2)])
  const [lens, setLens] = useState(LENS_OPTIONS[product.category][0].id)
  const [view, setView] = useState<View>('front')
  const [added, setAdded] = useState(false)
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
  const v = product.variants[vi]
  const inst = installments(product.price)
  const fav = isFavorite(product.id)
  const lensOpt = LENS_OPTIONS[product.category].find((l) => l.id === lens)!
  const photos = product.images ?? []

  const add = () => {
    addToCart({ productId: product.id, slug: product.slug, name: product.name, brand: product.brand, variantId: v.id, variantName: v.name, size, lensOption: lensOpt.label, price: product.price + lensOpt.add })
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
    onAdded?.()
  }

  const ask = whatsappLink(`Olá, ${site.name}! Tenho interesse no ${product.name} (${v.name}, tamanho ${size}, ${lensOpt.label}).`)

  return (
    <>
      {/* galeria */}
      <div className={cn('min-w-0', compact ? 'p-3' : 'lg:sticky lg:top-24 lg:self-start')}>
        <div
          className={cn('relative overflow-hidden', compact ? 'aspect-square rounded-[22px]' : 'aspect-[4/3.4] rounded-[28px]')}
          style={{ background: studioBg[product.category] }}
          onPointerMove={(e) => {
            if (compact || e.pointerType !== 'mouse') return
            const r = e.currentTarget.getBoundingClientRect()
            setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
          }}
          onPointerLeave={() => setZoom(null)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={view + vi}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.5, ease }}
              className="absolute inset-0 transition-transform duration-300"
              style={zoom ? { transform: `scale(1.6)`, transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            >
              {photos.length ? (
                <img src={photos[VIEWS.findIndex((x) => x.id === view)] ?? photos[0]} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <FrameRender product={product} variant={v} view={view} className="h-full w-full p-[7%]" />
              )}
            </motion.div>
          </AnimatePresence>
          {!compact && <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-white/70 px-3 py-1.5 text-xs font-medium backdrop-blur">Passe o cursor para ampliar</span>}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {VIEWS.map((x) => (
            <button key={x.id} onClick={() => setView(x.id)} aria-pressed={view === x.id} aria-label={x.label} className={cn('overflow-hidden rounded-2xl ring-2 transition', view === x.id ? 'ring-ink' : 'ring-transparent hover:ring-ink/20')} style={{ background: studioBg[product.category] }}>
              <FrameRender product={product} variant={v} view={x.id} className="aspect-[4/3] w-full p-2" />
            </button>
          ))}
        </div>
      </div>

      {/* informações */}
      <div className={cn('min-w-0', compact ? 'p-6 sm:p-8' : '')}>
        <p className="text-sm font-medium text-mist">{product.brand}</p>
        <h1 className={cn('mt-1 font-bold tracking-tightest', compact ? 'text-3xl' : 'text-[clamp(36px,4.4vw,60px)] leading-none')}>{product.name}</h1>
        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-2xl font-bold tabular-nums">{brl(product.price)}</span>
          {product.compareAt && <span className="text-mist line-through">{brl(product.compareAt)}</span>}
        </div>
        {inst && <p className="mt-1 text-sm text-graphite">ou {inst.n}× de {brl(inst.value)} sem juros</p>}
        <p className="mt-3 flex items-center gap-2 text-sm">
          <span className={cn('h-2 w-2 rounded-full', AVAIL[product.availability].dot)} /> {AVAIL[product.availability].label}
        </p>
        {!compact && <p className="mt-6 max-w-[520px] text-[16.5px] leading-relaxed text-graphite">{product.description}</p>}

        <fieldset className="mt-7">
          <legend className="mb-3 text-sm font-semibold">Cor: <span className="font-normal text-graphite">{v.name}</span></legend>
          <div className="flex gap-2.5">
            {product.variants.map((x, i) => (
              <button key={x.id} onClick={() => setVi(i)} aria-pressed={vi === i} aria-label={x.name} title={x.name} className={cn('h-10 w-10 rounded-full ring-offset-[3px] ring-offset-ice transition', vi === i ? 'ring-2 ring-ink' : 'ring-1 ring-ink/15 hover:ring-ink/40')} style={{ background: `linear-gradient(135deg, ${x.frame} 50%, ${x.accent} 50%)` }} />
            ))}
          </div>
        </fieldset>

        {product.sizes.length > 0 && (
          <fieldset className="mt-6">
            <legend className="mb-3 text-sm font-semibold">{product.category === 'relogios' ? 'Caixa' : 'Tamanho'} {(product.category === 'grau' || product.category === 'sol') && <span className="font-normal text-graphite">(largura da lente em mm)</span>}</legend>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button key={s} onClick={() => setSize(s)} aria-pressed={size === s} className={cn('h-11 min-w-14 rounded-full px-4 text-sm font-semibold ring-1 transition', size === s ? 'bg-ink text-ice ring-ink' : 'ring-ink/15 hover:ring-ink/40')}>{s}</button>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="mt-6">
          <legend className="mb-3 text-sm font-semibold">Opções de compra</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {LENS_OPTIONS[product.category].map((l) => (
              <button key={l.id} onClick={() => setLens(l.id)} aria-pressed={lens === l.id} className={cn('rounded-2xl p-4 text-left ring-1 transition', lens === l.id ? 'bg-white ring-2 ring-lens' : 'ring-ink/15 hover:ring-ink/40')}>
                <span className="block text-sm font-semibold">{l.label}</span>
                <span className="mt-0.5 block text-xs text-graphite">{l.note}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-8 flex gap-3">
          <Button size="lg" variant="dark" className="flex-1" onClick={add} icon={added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}>
            {added ? 'Adicionado' : 'Adicionar à sacola'}
          </Button>
          <button onClick={() => toggleFavorite(product.id)} aria-pressed={fav} aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'} className="grid h-14 w-14 shrink-0 place-items-center rounded-full ring-1 ring-ink/15 transition hover:ring-ink/40">
            <Heart className={cn('h-5 w-5', fav && 'fill-lens text-lens')} />
          </button>
        </div>
        <a href={ask} target="_blank" rel="noreferrer" className="mt-3 flex h-12 items-center justify-center gap-2 rounded-full text-sm font-semibold ring-1 ring-ink/15 transition hover:ring-ink/40">
          <MessageCircle className="h-4 w-4" /> Tirar dúvidas pelo {contactChannelLabel}
        </a>
        {compact && onDetails && (
          <button onClick={onDetails} className="mt-5 text-sm font-semibold underline underline-offset-4 hover:text-lens">Ver todos os detalhes</button>
        )}

        {!compact && (
          <>
            <dl className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
              {product.details.map((d) => (
                <div key={d.label} className="flex justify-between gap-6 py-3.5 text-sm">
                  <dt className="text-graphite">{d.label}</dt>
                  <dd className="text-right font-semibold">{d.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 flex items-start gap-3 text-sm text-graphite">
              <Truck className="mt-0.5 h-4 w-4 shrink-0" /> Retirada na loja com ajuste incluso. Envio e prazos confirmados no fechamento do pedido.
            </p>
          </>
        )}
      </div>
    </>
  )
}
