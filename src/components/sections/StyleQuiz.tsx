import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Product, Shape } from '../../data/types'
import { brl, cn } from '../../lib/format'
import { ease } from '../../lib/motion'
import { useRouter } from '../../lib/router'
import { useShop } from '../../store/shop'
import { FrameRender } from '../product/FrameRender'
import { ProductImage } from '../product/ProductCard'
import { Button } from '../ui/Button'
import { Eyebrow, SplitTitle } from '../ui/Reveal'

type Vibe = Product['style']['vibe'][number]
type ColorGroup = 'escuros' | 'quentes' | 'metais' | 'suaves'

const COLOR_GROUPS: Record<ColorGroup, string[]> = {
  escuros: ['preto', 'cinza', 'grafite'],
  quentes: ['marrom', 'havana'],
  metais: ['dourado', 'prata'],
  suaves: ['rosa', 'incolor', 'cristal'],
}

interface Answers {
  vibe?: Vibe
  shape?: Shape
  presence?: 'discreto' | 'marcante'
  color?: ColorGroup
}

const STEPS = [
  {
    key: 'vibe' as const,
    q: 'Qual estilo você prefere?',
    hint: 'Pense em como você gostaria de ser lembrado.',
    options: [
      { id: 'classico', label: 'Clássico', sub: 'Atemporal, elegante, seguro' },
      { id: 'minimal', label: 'Minimalista', sub: 'Linhas limpas, nada em excesso' },
      { id: 'ousado', label: 'Ousado', sub: 'Presença e atitude' },
      { id: 'criativo', label: 'Criativo', sub: 'Formas e cores com personalidade' },
    ],
  },
  {
    key: 'shape' as const,
    q: 'Qual formato chama sua atenção?',
    hint: 'Vá pelo olhar. Ajustamos as proporções no atendimento.',
    options: [
      { id: 'redondo', label: 'Redondo', sub: '' },
      { id: 'quadrado', label: 'Quadrado', sub: '' },
      { id: 'gatinho', label: 'Gatinho', sub: '' },
      { id: 'aviador', label: 'Aviador', sub: '' },
      { id: 'hexagonal', label: 'Geométrico', sub: '' },
      { id: 'retangular', label: 'Retangular', sub: '' },
    ],
  },
  {
    key: 'presence' as const,
    q: 'Prefere algo discreto ou marcante?',
    hint: 'Nenhuma resposta é errada.',
    options: [
      { id: 'discreto', label: 'Discreto', sub: 'Que acompanhe, sem roubar a cena' },
      { id: 'marcante', label: 'Marcante', sub: 'Que seja parte da conversa' },
    ],
  },
  {
    key: 'color' as const,
    q: 'Qual é sua preferência de cores?',
    hint: 'A cor muda muito a leitura do rosto.',
    options: [
      { id: 'escuros', label: 'Neutros escuros', sub: 'Preto, grafite, cinza', swatch: ['#121315', '#3A3C41'] },
      { id: 'quentes', label: 'Tons quentes', sub: 'Havana, tartaruga, marrom', swatch: ['#6B3E1F', '#C9A46B'] },
      { id: 'metais', label: 'Metais', sub: 'Dourado e prateado', swatch: ['#B8955A', '#AEB2B8'] },
      { id: 'suaves', label: 'Suaves', sub: 'Translúcidos e rosados', swatch: ['rgba(196,150,130,.7)', 'rgba(210,214,220,.9)'] },
    ],
  },
]

export function StyleQuiz() {
  const { products } = useShop()
  const { navigate } = useRouter()
  const [step, setStep] = useState(0)
  const [a, setA] = useState<Answers>({})
  const done = step >= STEPS.length

  const results = useMemo(() => {
    if (!done) return []
    const max = 10
    return products
      .filter((p) => p.category === 'grau' || p.category === 'sol')
      .map((p) => {
        const why: string[] = []
        let s = 0
        if (a.vibe && p.style.vibe.includes(a.vibe)) { s += 3; why.push('estilo') }
        if (a.shape && p.shape === a.shape) { s += 3; why.push('formato') }
        if (a.presence && p.style.presence === a.presence) { s += 2; why.push(a.presence) }
        if (a.color && COLOR_GROUPS[a.color].includes(p.colorFamily)) { s += 2; why.push('cores') }
        return { p, score: Math.round((s / max) * 100), why }
      })
      .sort((x, y) => y.score - x.score)
      .slice(0, 3)
  }, [done, a, products])

  const current = STEPS[step]
  const choose = (id: string) => {
    setA((s) => ({ ...s, [current.key]: id }))
    setTimeout(() => setStep((n) => n + 1), 260)
  }
  const restart = () => {
    setA({})
    setStep(0)
  }

  return (
    <section id="estilo" className="relative overflow-hidden bg-ink py-24 text-ice sm:py-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_85%_0%,rgba(38,156,197,.22),transparent_60%),radial-gradient(60%_50%_at_0%_100%,rgba(168,168,165,.12),transparent_60%)]" />
      <div className="relative mx-auto grid max-w-site gap-12 px-5 sm:px-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow tone="light">Consultoria de estilo</Eyebrow>
          <SplitTitle text="Qual armação combina com você?" className="mt-5 text-[clamp(34px,4.4vw,58px)] font-bold leading-[1.04] tracking-tightest" />
          <p className="mt-6 max-w-[380px] text-[16px] leading-relaxed text-ice/65">
            Quatro perguntas rápidas e uma seleção feita para o seu jeito. Depois, se quiser, continuamos a conversa na loja.
          </p>
          {/* progresso */}
          <div className="mt-10 flex items-center gap-4">
            <svg viewBox="0 0 48 48" className="h-14 w-14 -rotate-90" aria-hidden>
              <circle cx="24" cy="24" r="21" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="2" />
              <motion.circle cx="24" cy="24" r="21" fill="none" stroke="#269CC5" strokeWidth="2" strokeLinecap="round" animate={{ pathLength: Math.min(step, STEPS.length) / STEPS.length }} transition={{ duration: 0.8, ease }} />
            </svg>
            <div className="text-sm">
              <p className="font-semibold">{done ? 'Sua seleção está pronta' : `Pergunta ${step + 1} de ${STEPS.length}`}</p>
              <p className="text-ice/50">{done ? 'Baseada nas suas respostas' : 'Leva menos de um minuto'}</p>
            </div>
          </div>
        </div>

        <div className="min-h-[520px] lg:col-span-8">
          <AnimatePresence mode="wait">
            {!done ? (
              <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.5, ease }}>
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <h3 className="text-[clamp(24px,2.6vw,34px)] font-semibold tracking-tight">{current.q}</h3>
                    <p className="mt-2 text-ice/55">{current.hint}</p>
                  </div>
                  {step > 0 && (
                    <button onClick={() => setStep((n) => n - 1)} className="flex shrink-0 items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium hover:border-white/40">
                      <ArrowLeft className="h-4 w-4" /> Voltar
                    </button>
                  )}
                </div>
                <div className={cn('mt-8 grid gap-3', current.key === 'shape' ? 'grid-cols-2 sm:grid-cols-3' : 'sm:grid-cols-2')}>
                  {current.options.map((o, i) => {
                    const on = a[current.key] === o.id
                    return (
                      <motion.button
                        key={o.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.08 + i * 0.05, duration: 0.6, ease }}
                        onClick={() => choose(o.id)}
                        aria-pressed={on}
                        className={cn(
                          'group relative overflow-hidden rounded-[22px] p-6 text-left ring-1 transition-all duration-500',
                          on ? 'bg-lens ring-lens' : 'bg-white/[0.04] ring-white/10 hover:bg-white/[0.08] hover:ring-white/30',
                        )}
                      >
                        {current.key === 'shape' && <ShapeIcon shape={o.id as Shape} on={on} products={products} />}
                        {'swatch' in o && o.swatch && (
                          <span className="mb-5 flex">
                            {o.swatch.map((c) => <span key={c} className="-mr-2 h-10 w-10 rounded-full ring-2 ring-ink" style={{ background: c }} />)}
                          </span>
                        )}
                        <span className="block text-lg font-semibold">{o.label}</span>
                        {o.sub && <span className={cn('mt-1 block text-sm', on ? 'text-white/80' : 'text-ice/55')}>{o.sub}</span>}
                        <span className="absolute right-5 top-5 h-5 w-5 rounded-full border border-white/30 transition group-hover:border-white/70">
                          {on && <motion.span layoutId="quiz-dot" className="absolute inset-1 rounded-full bg-white" />}
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div key="res" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease }}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h3 className="flex items-center gap-3 text-[clamp(24px,2.6vw,34px)] font-semibold tracking-tight">
                    <Sparkles className="h-6 w-6 text-lens" /> Selecionamos para você
                  </h3>
                  <button onClick={restart} className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium hover:border-white/40">
                    <RotateCcw className="h-4 w-4" /> Refazer
                  </button>
                </div>
                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                  {results.map(({ p, score, why }, i) => (
                    <motion.button
                      key={p.id}
                      onClick={() => navigate({ name: 'product', slug: p.slug })}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.12, duration: 0.8, ease }}
                      className="group overflow-hidden rounded-[22px] bg-white/[0.05] text-left ring-1 ring-white/10 transition hover:ring-lens"
                    >
                      <ProductImage product={p} className="aspect-[4/3]" />
                      <div className="p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-ice/50">{p.brand}</span>
                          <span className="rounded-full bg-lens/20 px-2.5 py-1 text-xs font-bold text-lens-light">{score}% compatível</span>
                        </div>
                        <p className="mt-2 text-lg font-semibold">{p.name}</p>
                        <p className="text-sm text-ice/60">{brl(p.price)}</p>
                        {why.length > 0 && <p className="mt-3 text-xs text-ice/50">Combina em: {why.join(', ')}</p>}
                      </div>
                    </motion.button>
                  ))}
                </div>
                <div className="mt-8 flex flex-col gap-3 rounded-[22px] bg-white/[0.04] p-6 ring-1 ring-white/10 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-ice/75">Quer experimentar pessoalmente? Separamos esses modelos para sua visita.</p>
                  <Button onClick={() => navigate({ name: 'home', section: 'agendar' })}>Agendar consultoria</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

function ShapeIcon({ shape, on, products }: { shape: Shape; on: boolean; products: Product[] }) {
  const base = products.find((p) => p.shape === shape && p.category === 'grau') ?? products.find((p) => p.shape === shape) ?? products[0]
  const mono: Product = {
    ...base,
    category: 'grau',
    shape,
    variants: [{ id: 'm', name: shape, frame: on ? '#FFFFFF' : '#F5F4F0', accent: on ? '#FFFFFF' : '#A8A8A5', lens: 'rgba(255,255,255,0.06)' }],
  }
  return <FrameRender product={mono} className="mb-3 h-20 w-full" />
}
