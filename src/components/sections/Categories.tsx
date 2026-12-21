import { ArrowUpRight } from 'lucide-react'
import grau from '../../assets/img/grau.jpg'
import lentes from '../../assets/img/lentes.jpg'
import sol from '../../assets/img/sol.jpg'
import type { Category } from '../../data/types'
import { cn } from '../../lib/format'
import { useGo } from '../../lib/useGo'
import { useShop } from '../../store/shop'
import { Eyebrow, Reveal, SplitTitle } from '../ui/Reveal'

/**
 * Cada categoria é uma faixa editorial: a fotografia aparece no enquadramento
 * original (sem ampliação) e se dissolve no fundo do card por máscara,
 * alternando o lado a cada linha.
 */
const ROWS: { cat: Category; title: string; text: string; img: string; alt: string; glow: string; pos: string }[] = [
  {
    cat: 'grau', title: 'Óculos de grau', text: 'Armações escolhidas a dedo, com lentes orientadas para a sua rotina.',
    img: grau, alt: 'Armação de acetato preta sobre superfície clara', glow: 'rgba(191,186,183,.28)', pos: 'object-center',
  },
  {
    cat: 'sol', title: 'Óculos de sol', text: 'Proteção UV e presença em cada detalhe, do clássico ao contemporâneo.',
    img: sol, alt: 'Óculos de sol aviador com lentes escuras sob luz quente', glow: 'rgba(216,183,161,.30)', pos: 'object-center',
  },
  {
    cat: 'lentes', title: 'Lentes de contato', text: 'Liberdade para ver o mundo, com orientação de uso e cuidados.',
    img: lentes, alt: 'Duas lentes de contato transparentes sobre fundo azul claro', glow: 'rgba(38,156,197,.30)', pos: 'object-[50%_62%]',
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
        <div className="grid gap-4 sm:gap-5">
          {ROWS.map((r, i) => (
            <CategoryRow key={r.cat} {...r} flip={i % 2 === 1} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

function CategoryRow({ cat, title, text, img, alt, glow, pos, flip, index }: (typeof ROWS)[number] & { flip: boolean; index: number }) {
  const go = useGo()
  const { products } = useShop()
  const count = products.filter((p) => p.category === cat).length

  return (
    <Reveal delay={index * 0.08}>
      <button
        onClick={() => go('colecao', cat)}
        aria-label={`Explorar ${title}`}
        className="group relative grid w-full overflow-hidden rounded-[28px] bg-ink-800 text-left text-ice focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lens lg:grid-cols-12"
      >
        {/* brilho com a cor da foto, para costurar foto e fundo */}
        <span className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-700 group-hover:opacity-100" style={{ background: `radial-gradient(60% 90% at ${flip ? '28%' : '72%'} 50%, ${glow}, transparent 70%)` }} />

        {/* fotografia */}
        <div className={cn('relative lg:col-span-8', flip ? 'lg:order-1' : 'lg:order-2')}>
          <div className="relative overflow-hidden">
            <img
              src={img}
              alt={alt}
              loading="lazy"
              className={cn('aspect-[2.3/1] w-full object-cover transition-transform duration-[1400ms] ease-lux group-hover:scale-[1.03] max-lg:[mask-image:linear-gradient(to_bottom,#000_60%,transparent)]', pos)}
            />
          </div>
          <span
            className="pointer-events-none absolute inset-0 hidden lg:block"
            style={{ background: flip ? 'linear-gradient(to left, #1A1B1E 0%, rgba(26,27,30,.0) 38%)' : 'linear-gradient(to right, #1A1B1E 0%, rgba(26,27,30,.0) 38%)' }}
          />
        </div>

        {/* texto */}
        <div className={cn('relative flex flex-col justify-end gap-6 p-6 sm:p-8 lg:col-span-4 lg:justify-center lg:p-12', flip ? 'lg:order-2' : 'lg:order-1')}>
          <span className="w-fit rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium ring-1 ring-white/15">{count} {count === 1 ? 'modelo' : 'modelos'}</span>
          <div>
            <h3 className="text-[clamp(30px,3.2vw,46px)] font-bold leading-none tracking-tightest">{title}</h3>
            <p className="mt-4 max-w-[340px] text-[15.5px] leading-relaxed text-ice/65">{text}</p>
          </div>
          <span className="flex w-fit items-center gap-2 rounded-full bg-ice py-2 pl-4 pr-2 text-sm font-semibold text-ink transition-all duration-500 ease-lux group-hover:bg-lens group-hover:text-white">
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
