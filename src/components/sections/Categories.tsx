import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useRef } from 'react'
import grau from '../../assets/img/grau.jpg'
import lentes from '../../assets/img/lentes.jpg'
import sol from '../../assets/img/sol.jpg'
import type { Category } from '../../data/types'
import { cn } from '../../lib/format'
import { useGo } from '../../lib/useGo'
import { useShop } from '../../store/shop'
import { Eyebrow, Reveal, SplitTitle } from '../ui/Reveal'

const CARDS: { cat: Category; title: string; text: string; img: string; alt: string; tint: string; className: string; pos: string }[] = [
  {
    cat: 'grau', title: 'Óculos de grau', text: 'Armações escolhidas a dedo, com lentes orientadas para a sua rotina.',
    img: grau, alt: 'Armação de acetato preta sobre superfície clara', tint: 'from-ink/80 via-ink/20', className: 'lg:col-span-7 h-[400px] lg:h-[440px]', pos: 'object-center',
  },
  {
    cat: 'sol', title: 'Óculos de sol', text: 'Proteção UV e presença em cada detalhe, do clássico ao contemporâneo.',
    img: sol, alt: 'Óculos de sol aviador com lentes escuras sob luz quente', tint: 'from-[#2a1a0e]/85 via-[#2a1a0e]/20', className: 'lg:col-span-5 h-[400px] lg:h-[440px]', pos: 'object-[38%_50%]',
  },
  {
    cat: 'lentes', title: 'Lentes de contato', text: 'Liberdade para ver o mundo, com orientação de uso e cuidados.',
    img: lentes, alt: 'Duas lentes de contato transparentes sobre fundo azul claro', tint: 'from-[#0b3a50]/80 via-[#0b3a50]/10', className: 'lg:col-span-12 h-[340px] lg:h-[360px]', pos: 'object-[60%_55%]',
  },
]

export function Categories() {
  return (
    <section id="categorias" className="relative bg-ice py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-site px-5 sm:px-10">
        <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Categorias</Eyebrow>
            <SplitTitle text={'Três formas de ver.\nUma só assinatura.'} className="mt-5 text-[clamp(36px,5vw,68px)] font-bold leading-[1.02] tracking-tightest" />
          </div>
          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.2}>
            <p className="text-[17px] leading-relaxed text-graphite">
              Cada linha tem sua própria personalidade, mas todas compartilham o mesmo cuidado: materiais de qualidade, ajuste preciso e atendimento sem pressa.
            </p>
          </Reveal>
        </div>
        <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
          {CARDS.map((c, i) => (
            <CategoryCard key={c.cat} {...c} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

function CategoryCard({ cat, title, text, img, alt, tint, className, pos, index }: (typeof CARDS)[number] & { index: number }) {
  const go = useGo()
  const { products } = useShop()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLButtonElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-5%', '5%'])
  const count = products.filter((p) => p.category === cat).length

  return (
    <Reveal delay={index * 0.12} className={cn('min-w-0', className)}>
      <button
        ref={ref}
        onClick={() => go('colecao', cat)}
        className="group relative block h-full w-full overflow-hidden rounded-[28px] bg-ink text-left text-ice focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lens"
        aria-label={`Explorar ${title}`}
      >
        <motion.img style={{ y }} src={img} alt={alt} loading="lazy" className={cn('absolute inset-0 h-[112%] w-full -translate-y-[6%] object-cover transition-transform duration-[1400ms] ease-lux group-hover:scale-[1.07]', pos)} />
        <div className={cn('absolute inset-0 bg-gradient-to-t to-transparent transition-opacity duration-700', tint)} />
        {/* sobreposição dinâmica: um feixe de luz azul atravessa o card */}
        <div className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-lens/25 to-transparent mix-blend-screen transition-transform duration-[1200ms] ease-lux group-hover:translate-x-[120%]" />
        <div className="absolute inset-0 bg-lens/0 transition-colors duration-700 group-hover:bg-lens/10" />

        <div className="absolute left-6 top-6 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur-md ring-1 ring-white/20 sm:left-8 sm:top-8">
          {count} {count === 1 ? 'modelo' : 'modelos'}
        </div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:p-8">
          <div className="max-w-[420px]">
            <h3 className="text-[clamp(28px,3vw,40px)] font-bold leading-none tracking-tight">{title}</h3>
            <p className="mt-3 max-h-0 overflow-hidden text-[15px] leading-relaxed text-ice/80 opacity-0 transition-all duration-700 ease-lux group-hover:max-h-24 group-hover:opacity-100 max-lg:max-h-24 max-lg:opacity-100">
              {text}
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-2 rounded-full bg-ice py-2 pl-4 pr-2 text-sm font-semibold text-ink transition-all duration-500 ease-lux group-hover:bg-lens group-hover:text-white">
            Explorar
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-ice transition-transform duration-500 ease-lux group-hover:rotate-45 group-hover:bg-white group-hover:text-lens">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </span>
        </div>
      </button>
    </Reveal>
  )
}
