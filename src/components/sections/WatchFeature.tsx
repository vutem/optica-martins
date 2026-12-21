import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { brl, installments } from '../../lib/format'
import { useRouter } from '../../lib/router'
import { useShop } from '../../store/shop'
import { FrameRender } from '../product/FrameRender'
import { Button } from '../ui/Button'
import { Eyebrow, Reveal, SplitTitle } from '../ui/Reveal'

/** Destaque de relógios na home: mostra que a loja também vende relógios. */
export function WatchFeature() {
  const { products } = useShop()
  const { navigate } = useRouter()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const rotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-10, 8])
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['8%', '-8%'])
  const watches = products.filter((p) => p.category === 'relogios')
  const featured = watches[0]
  if (!featured) return null
  const inst = installments(featured.price)

  return (
    <section id="tempo" ref={ref} className="grain relative overflow-hidden bg-ink-800 py-24 text-ice sm:py-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_60%_at_30%_50%,rgba(38,156,197,.2),transparent_70%)]" />
      <div className="relative mx-auto grid max-w-site items-center gap-12 px-5 sm:px-10 lg:grid-cols-12">
        <motion.button
          style={{ rotate, y }}
          onClick={() => navigate({ name: 'product', slug: featured.slug })}
          className="relative order-2 lg:order-1 lg:col-span-6"
          aria-label={`Ver ${featured.name}`}
        >
          <div className="absolute inset-[14%] rounded-full border border-white/10" />
          <div className="absolute inset-[24%] rounded-full border border-dashed border-lens/30" />
          <FrameRender product={featured} view="front" className="relative w-full" />
        </motion.button>
        <div className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
          <Eyebrow tone="light">Novo na loja · Relógios</Eyebrow>
          <SplitTitle text={'Para quem cuida\nde cada detalhe.'} className="mt-5 text-[clamp(34px,4.4vw,60px)] font-bold leading-[1.03] tracking-tightest" />
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-[440px] text-[16.5px] leading-relaxed text-ice/70">
              Além dos óculos, agora você encontra relógios selecionados com o mesmo critério. Ajuste de pulseira incluso.
            </p>
            <div className="mt-8 rounded-[22px] bg-white/[0.05] p-5 ring-1 ring-white/10">
              <p className="text-xs text-ice/50">{featured.brand}</p>
              <div className="mt-1 flex items-baseline justify-between gap-4">
                <p className="text-xl font-semibold">{featured.name}</p>
                <p className="text-xl font-bold tabular-nums">{brl(featured.price)}</p>
              </div>
              {inst && <p className="mt-1 text-sm text-ice/55">{inst.n}× de {brl(inst.value)} sem juros</p>}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={() => navigate({ name: 'product', slug: featured.slug })}>Ver o {featured.name}</Button>
              <Button size="lg" variant="ghost" className="text-ice" onClick={() => navigate({ name: 'watches' })}>
                Todos os relógios ({watches.length})
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
