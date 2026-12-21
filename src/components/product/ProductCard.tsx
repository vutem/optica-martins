import { motion } from 'framer-motion'
import { Eye, Heart } from 'lucide-react'
import { useState } from 'react'
import type { Availability, Product } from '../../data/types'
import { brl, cn, installments } from '../../lib/format'
import { useRouter } from '../../lib/router'
import { useShop } from '../../store/shop'
import { FrameRender, studioBg } from './FrameRender'

export const AVAIL: Record<Availability, { label: string; dot: string }> = {
  'em-estoque': { label: 'Em estoque', dot: 'bg-emerald-500' },
  'ultimas-unidades': { label: 'Últimas unidades', dot: 'bg-amber-500' },
  'sob-encomenda': { label: 'Sob encomenda', dot: 'bg-mist' },
}

export function ProductImage({ product, variantIndex = 0, hover = false, className }: { product: Product; variantIndex?: number; hover?: boolean; className?: string }) {
  const v = product.variants[variantIndex]
  const imgs = product.images
  return (
    <div className={cn('relative overflow-hidden', className)} style={{ background: studioBg[product.category] }}>
      {imgs?.length ? (
        <>
          <img src={imgs[0]} alt={product.name} loading="lazy" className={cn('absolute inset-0 h-full w-full object-cover transition-opacity duration-700', hover && imgs[1] && 'opacity-0')} />
          {imgs[1] && <img src={imgs[1]} alt="" loading="lazy" className={cn('absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700', hover && 'opacity-100')} />}
        </>
      ) : (
        <>
          <FrameRender product={product} variant={v} view="front" className={cn('absolute inset-0 m-auto h-full w-full p-[6%] transition-all duration-700 ease-lux', hover ? 'scale-95 opacity-0' : 'opacity-100')} />
          <FrameRender product={product} variant={v} view="angle" className={cn('absolute inset-0 m-auto h-full w-full p-[6%] transition-all duration-700 ease-lux', hover ? 'scale-100 opacity-100' : 'scale-105 opacity-0')} />
        </>
      )}
    </div>
  )
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { navigate } = useRouter()
  const { toggleFavorite, isFavorite, setQuickView } = useShop()
  const [hover, setHover] = useState(false)
  const [vi, setVi] = useState(0)
  const fav = isFavorite(product.id)
  const inst = installments(product.price)
  const open = () => navigate({ name: 'product', slug: product.slug })

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 8) * 0.04 }}
      className="group min-w-0"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="relative">
        <button onClick={open} className="block w-full overflow-hidden rounded-[24px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lens" aria-label={`Ver ${product.name}`}>
          <ProductImage product={product} variantIndex={vi} hover={hover} className="aspect-[4/3.6] transition-transform duration-700 ease-lux group-hover:scale-[1.015]" />
        </button>
        <div className="pointer-events-none absolute left-4 top-4 flex gap-1.5">
          {product.isNew && <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-ice">Novo</span>}
          {product.compareAt && <span className="rounded-full bg-lens px-2.5 py-1 text-[11px] font-semibold text-white">Oferta</span>}
        </div>
        <button
          onClick={() => toggleFavorite(product.id)}
          aria-pressed={fav}
          aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white/70 backdrop-blur-md transition hover:bg-white"
        >
          <motion.span animate={fav ? { scale: [1, 1.35, 1] } : { scale: 1 }} transition={{ duration: 0.45 }}>
            <Heart className={cn('h-[18px] w-[18px] transition-colors', fav ? 'fill-lens text-lens' : 'text-ink')} />
          </motion.span>
        </button>
        <button
          onClick={() => setQuickView(product)}
          className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink/90 px-4 py-2.5 text-[13px] font-semibold text-ice backdrop-blur transition-all duration-500 ease-lux lg:translate-y-4 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
        >
          <Eye className="h-4 w-4" /> Visualização rápida
        </button>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-mist">{product.brand}</p>
          <h3 className="mt-0.5 truncate text-[17px] font-semibold tracking-tight">
            <button onClick={open} className="hover:text-lens">{product.name}</button>
          </h3>
        </div>
        <div className="text-right">
          <p className="text-[16px] font-bold tabular-nums">{brl(product.price)}</p>
          {product.compareAt && <p className="text-xs tabular-nums text-mist line-through">{brl(product.compareAt)}</p>}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 px-1">
        <p className="text-[12.5px] text-graphite">{inst ? `${inst.n}× de ${brl(inst.value)} sem juros` : 'À vista'}</p>
        <p className="flex items-center gap-1.5 text-[12px] text-graphite">
          <span className={cn('h-1.5 w-1.5 rounded-full', AVAIL[product.availability].dot)} />
          {AVAIL[product.availability].label}
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between px-1">
        <div className="flex gap-1.5" role="radiogroup" aria-label="Cores">
          {product.variants.map((v, i) => (
            <button
              key={v.id}
              role="radio"
              aria-checked={vi === i}
              aria-label={v.name}
              title={v.name}
              onClick={() => setVi(i)}
              className={cn('h-5 w-5 rounded-full ring-offset-2 ring-offset-ice transition', vi === i ? 'ring-2 ring-ink' : 'ring-1 ring-ink/15 hover:ring-ink/40')}
              style={{ background: `linear-gradient(135deg, ${v.frame} 50%, ${v.accent} 50%)` }}
            />
          ))}
        </div>
        <button onClick={open} className="text-[13px] font-semibold underline decoration-ink/20 underline-offset-4 transition hover:text-lens hover:decoration-lens">
          Ver detalhes
        </button>
      </div>
    </motion.article>
  )
}
