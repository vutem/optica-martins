import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Eye, Glasses, Layers, UserRound } from 'lucide-react'
import { useRef } from 'react'
import equip from '../../assets/img/equip.jpg'
import { useGo } from '../../lib/useGo'
import { Button } from '../ui/Button'
import { Eyebrow, Reveal, SplitTitle } from '../ui/Reveal'

const SERVICES = [
  { icon: Eye, title: 'Avaliação visual', text: 'Conferimos sua receita, tiramos medidas pupilares e de altura e indicamos o que considerar na escolha dos óculos.' },
  { icon: Glasses, title: 'Consultoria para escolha de armações', text: 'Formato de rosto, proporções, estilo e rotina: ajudamos a encontrar a armação que é sua.' },
  { icon: Layers, title: 'Orientação sobre lentes', text: 'Materiais, espessuras, antirreflexo, filtros e multifocais explicados sem jargão.' },
  { icon: UserRound, title: 'Atendimento personalizado', text: 'Hora marcada, acompanhamento do pedido e ajustes sempre que você precisar.' },
]

export function Services() {
  const go = useGo()
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 0.5], reduce ? [1, 1] : [1.04, 1])
  const rot = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90])

  return (
    <section id="servicos" className="relative bg-ice py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-site px-5 sm:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div ref={ref} className="grain relative flex flex-col overflow-hidden rounded-[32px] bg-ink text-ice lg:col-span-6">
            {/* foto no enquadramento original, dissolvida no fundo escuro */}
            <div className="relative">
              <motion.img style={{ scale }} src={equip} alt="Refrator e lentes de equipamento óptico profissional" loading="lazy" className="aspect-[2.3/1] w-full object-cover [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_70%_40%,rgba(38,156,197,.18),transparent_70%)] mix-blend-screen" />
            </div>
            <div className="relative flex flex-1 flex-col justify-between gap-10 p-6 pt-2 sm:p-10 sm:pt-2">
              <div className="flex items-center gap-6">
                <motion.svg style={{ rotate: rot }} viewBox="0 0 200 200" className="h-28 w-28 shrink-0" aria-hidden>
                  <circle cx="100" cy="100" r="96" fill="none" stroke="#fff" strokeOpacity=".25" />
                  <circle cx="100" cy="100" r="70" fill="none" stroke="#269CC5" strokeDasharray="2 6" />
                  {Array.from({ length: 36 }).map((_, i) => (
                    <line key={i} x1="100" y1="4" x2="100" y2={i % 3 ? 10 : 16} stroke="#fff" strokeOpacity=".4" transform={`rotate(${i * 10} 100 100)`} />
                  ))}
                  <line x1="100" y1="60" x2="100" y2="140" stroke="#fff" strokeOpacity=".3" />
                  <line x1="60" y1="100" x2="140" y2="100" stroke="#fff" strokeOpacity=".3" />
                </motion.svg>
                <p className="max-w-[320px] text-[17px] leading-relaxed text-ice/75">Tecnologia a serviço do atendimento, não no lugar dele.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {['Atendimento com hora marcada', 'Equipe dedicada', 'Ajustes e manutenção'].map((t) => (
                  <span key={t} className="rounded-full bg-white/10 px-3.5 py-2 text-xs font-medium text-ice ring-1 ring-white/20">{t}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:col-span-6 lg:pl-6">
            <Eyebrow>Exames e cuidados visuais</Eyebrow>
            <SplitTitle text={'Sua visão merece\natenção especial.'} className="mt-5 text-[clamp(34px,4.6vw,62px)] font-bold leading-[1.03] tracking-tightest" />
            <ul className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
              {SERVICES.map((s, i) => (
                <Reveal as="li" key={s.title} delay={i * 0.08} className="group">
                  <div className="flex gap-5 py-6">
                    <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white ring-1 ring-ink/10 transition-all duration-500 group-hover:bg-lens group-hover:text-white group-hover:ring-lens">
                      <s.icon className="h-5 w-5" />
                    </span>
                    <div className="flex-1">
                      <h3 className="flex items-center justify-between gap-3 text-lg font-semibold tracking-tight">
                        {s.title}
                        <ArrowUpRight className="h-5 w-5 -translate-x-2 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100" />
                      </h3>
                      <p className="mt-1.5 text-[15.5px] leading-relaxed text-graphite">{s.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Button size="lg" onClick={() => go('agendar')}>Agende sua avaliação</Button>
              <p className="max-w-[300px] text-xs leading-relaxed text-mist">
                Nossos serviços orientam a escolha de óculos e lentes e não substituem a consulta com médico oftalmologista.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
