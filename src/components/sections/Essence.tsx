import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { Gem, Glasses, HeartHandshake } from 'lucide-react'
import { useRef } from 'react'
import equip from '../../assets/img/equip.jpg'
import { Eyebrow, Reveal } from '../ui/Reveal'

const STATEMENT =
  'Óculos não são apenas um instrumento para enxergar. São a primeira coisa que as pessoas percebem em você. Por isso, cada escolha aqui começa por uma conversa.'

const PILLARS = [
  { icon: Glasses, title: 'Curadoria com critério', text: 'Selecionamos armações pelo acabamento, conforto e durabilidade, não pelo volume.' },
  { icon: HeartHandshake, title: 'Atendimento sem pressa', text: 'Ouvimos sua rotina, seu estilo e suas dúvidas antes de sugerir qualquer coisa.' },
  { icon: Gem, title: 'Ajuste de verdade', text: 'Medidas, ajustes e manutenção para que os óculos fiquem certos no seu rosto.' },
]

export function Essence() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  const words = STATEMENT.split(' ')

  return (
    <section id="essencia" className="relative overflow-hidden bg-ink py-24 text-ice sm:py-36">
      <div className="pointer-events-none absolute -left-40 top-20 h-[520px] w-[520px] rounded-full bg-lens/10 blur-[120px]" />
      <div className="relative mx-auto max-w-site px-5 sm:px-10">
        <Eyebrow tone="light">Nossa essência</Eyebrow>
        <div ref={ref} className="mt-8 max-w-[1100px]">
          <p className="text-[clamp(28px,4.2vw,58px)] font-semibold leading-[1.12] tracking-[-0.03em]">
            {words.map((w, i) => (
              <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} still={!!reduce}>
                {w}
              </Word>
            ))}
          </p>
        </div>

        <div className="mt-20 grid gap-10 lg:mt-28 lg:grid-cols-12 lg:gap-8">
          <Reveal className="relative overflow-hidden rounded-[28px] lg:col-span-5">
            <img src={equip} alt="Equipamento óptico profissional em detalhe" loading="lazy" className="h-[320px] w-full object-cover grayscale-[30%] lg:h-full" />
            <div className="absolute inset-0 bg-gradient-to-tr from-ink/70 to-transparent" />
            <p className="absolute bottom-6 left-6 right-6 text-sm text-ice/80">Tecnologia a serviço do atendimento, não no lugar dele.</p>
          </Reveal>
          <ul className="grid gap-px overflow-hidden rounded-[28px] bg-white/10 lg:col-span-7">
            {PILLARS.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 0.1} className="group flex gap-6 bg-ink p-7 transition-colors duration-500 hover:bg-ink-800 sm:p-9">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/15 text-lens transition-all duration-500 group-hover:border-lens group-hover:bg-lens group-hover:text-white">
                  <p.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">{p.title}</h3>
                  <p className="mt-2 max-w-[460px] text-[15.5px] leading-relaxed text-ice/65">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Word({ children, progress, range, still }: { children: string; progress: MotionValue<number>; range: [number, number]; still: boolean }) {
  const opacity = useTransform(progress, range, still ? [1, 1] : [0.16, 1])
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{' '}
    </>
  )
}
