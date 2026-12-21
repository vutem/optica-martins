import { useReducedMotion } from 'framer-motion'
import { site } from '../../config/site'
import { cn } from '../../lib/format'
import { Eyebrow } from '../ui/Reveal'

const PILLARS = ['Armações selecionadas', 'Lentes orientadas', 'Ajuste preciso', 'Atendimento com hora marcada', 'Manutenção e cuidado', 'Curadoria autoral']

/**
 * Faixa de marcas. Mostra apenas logotipos autorizados cadastrados em `site.brands`.
 * Enquanto não houver marcas cadastradas, exibe os pilares da curadoria da loja,
 * para nunca sugerir uma parceria que não existe.
 */
export function Brands() {
  const reduce = useReducedMotion()
  const hasBrands = site.brands.length > 0
  const items = hasBrands ? site.brands.map((b) => b.name) : PILLARS
  const loop = [...items, ...items]

  return (
    <section id="marcas" className="relative overflow-hidden border-y border-ink/10 bg-ice py-16 text-ink sm:py-20">
      <div className="mx-auto mb-10 flex max-w-site flex-wrap items-end justify-between gap-4 px-5 sm:px-10">
        <div>
          <Eyebrow>{hasBrands ? 'Marcas parceiras' : 'Curadoria Martins'}</Eyebrow>
          <p className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{hasBrands ? 'Marcas que você encontra na loja.' : 'O que guia cada peça da nossa vitrine.'}</p>
        </div>
      </div>
      <div className="group relative flex [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]" aria-label={hasBrands ? 'Marcas' : 'Pilares'}>
        {[0, 1].map((k) => (
          <ul key={k} aria-hidden={k === 1} className={cn('flex shrink-0 items-center gap-16 pr-16', !reduce && 'animate-[marquee_42s_linear_infinite] group-hover:[animation-play-state:paused]')}>
            {loop.map((t, i) => (
              <li key={i} className="flex shrink-0 items-center gap-16">
                {hasBrands ? (
                  <img src={site.brands[i % site.brands.length].logo} alt={t} className="h-8 w-auto opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0" />
                ) : (
                  <span className="whitespace-nowrap text-[clamp(22px,2.6vw,36px)] font-light tracking-tight text-ink/70">{t}</span>
                )}
                <svg viewBox="0 0 20 20" className="h-4 w-4 text-lens" aria-hidden><circle cx="7" cy="10" r="5.5" fill="none" stroke="currentColor" /><circle cx="13" cy="10" r="5.5" fill="none" stroke="currentColor" /></svg>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}
