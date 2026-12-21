import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import hero from '../../assets/img/hero.jpg'
import { ease } from '../../lib/motion'
import { useGo } from '../../lib/useGo'
import { Button } from '../ui/Button'
import { SplitTitle } from '../ui/Reveal'

const ZOOM = 1.6
const LENS_R = 105

export function Hero({ started }: { started: boolean }) {
  const go = useGo()
  const reduce = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<HTMLDivElement>(null)
  const [lensOn, setLensOn] = useState(false)
  const [fine, setFine] = useState(false)

  useEffect(() => setFine(matchMedia('(pointer: fine) and (min-width: 1024px)').matches), [])

  // profundidade com o cursor
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 20 })
  const sy = useSpring(my, { stiffness: 60, damping: 20 })
  const imgX = useTransform(sx, (v) => v * -14)
  const imgY = useTransform(sy, (v) => v * -10)
  const ringX = useTransform(sx, (v) => v * 36)
  const ringY = useTransform(sy, (v) => v * 26)
  const streakX = useTransform(sx, (v) => v * 70)

  // parallax de rolagem
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const parY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '18%'])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-30%'])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const onMove = (e: React.PointerEvent) => {
    if (reduce) return
    const r = sectionRef.current!.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)

    const frame = frameRef.current
    const lens = lensRef.current
    if (!fine || !frame || !lens) return
    const f = frame.getBoundingClientRect()
    const cx = e.clientX - f.left
    const cy = e.clientY - f.top
    const inside = cx > 0 && cy > 0 && cx < f.width && cy < f.height
    setLensOn(inside)
    if (!inside) return
    // no desktop a foto ocupa o quadro inteiro, sem corte
    const W = f.width
    const H = f.height
    const ox = 0
    const oy = 0
    lens.style.transform = `translate3d(${cx - LENS_R}px, ${cy - LENS_R}px, 0)`
    lens.style.backgroundSize = `${W * ZOOM}px ${H * ZOOM}px`
    lens.style.backgroundPosition = `${LENS_R - (cx - ox) * ZOOM}px ${LENS_R - (cy - oy) * ZOOM}px`
  }

  const d = (n: number) => (started ? n : 99)

  return (
    <section
      id="inicio"
      ref={sectionRef}
      onPointerMove={onMove}
      onPointerLeave={() => {
        mx.set(0)
        my.set(0)
        setLensOn(false)
      }}
      className="grain relative isolate h-[100svh] min-h-[680px] overflow-hidden bg-ink text-ice"
    >
      {/* fotografia: enquadramento original, dissolvida no fundo por máscara */}
      <motion.div style={{ y: parY }} className="absolute inset-x-0 top-16 h-[44%] sm:top-0 sm:h-[60%] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-full lg:w-[76%]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_55%_at_60%_50%,rgba(109,114,117,.35),transparent_70%)]" />
        <div className="absolute inset-0 lg:flex lg:items-center">
        <motion.div
          ref={frameRef}
          style={{ x: imgX, y: imgY }}
          initial={{ scale: 1.08, opacity: 0, filter: 'blur(10px)' }}
          animate={started ? { scale: 1, opacity: 1, filter: 'blur(0px)' } : {}}
          transition={{ duration: 2.2, ease }}
          className="relative h-full w-full lg:h-auto"
        >
          <img
            src={hero}
            alt="Modelo ajustando óculos de armação metálica fina"
            fetchPriority="high"
            className="hero-mask h-full w-full object-cover object-[42%_35%] lg:h-auto lg:object-contain"
          />
          {fine && (
            <div
              ref={lensRef}
              aria-hidden
              className="pointer-events-none absolute left-0 top-0 rounded-full ring-1 ring-white/40 transition-opacity duration-500"
              style={{
                width: LENS_R * 2,
                height: LENS_R * 2,
                opacity: lensOn ? 1 : 0,
                backgroundImage: `url(${hero})`,
                backgroundRepeat: 'no-repeat',
                boxShadow: '0 30px 80px -20px rgba(0,0,0,.6), inset 0 0 0 10px rgba(255,255,255,.06), inset 0 0 40px rgba(38,156,197,.35)',
              }}
            >
              <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,.35),transparent_40%)]" />
              <span className="absolute inset-[-14px] rounded-full border border-white/15" />
            </div>
          )}
        </motion.div>
        </div>
        {/* tonalização leve para casar a foto com a paleta */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(17,18,20,0)_40%,rgba(38,156,197,.08))] mix-blend-color" />
      </motion.div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent lg:hidden" />

      {/* refração */}
      <motion.svg style={{ x: ringX, y: ringY }} className="pointer-events-none absolute -right-40 top-1/2 hidden h-[900px] w-[900px] -translate-y-1/2 lg:block" viewBox="0 0 900 900" aria-hidden>
        {[180, 260, 340, 420].map((r, i) => (
          <motion.circle key={r} cx="450" cy="450" r={r} fill="none" stroke={i === 1 ? '#269CC5' : '#F5F4F0'} strokeOpacity={i === 1 ? 0.5 : 0.12} strokeWidth={i === 1 ? 1.2 : 1}
            initial={{ pathLength: 0 }} animate={started ? { pathLength: 1 } : {}} transition={{ duration: 2.4, ease, delay: 0.6 + i * 0.15 }} />
        ))}
      </motion.svg>
      <motion.div style={{ x: streakX }} className="pointer-events-none absolute left-[42%] top-0 hidden h-full w-[38%] rotate-[14deg] bg-gradient-to-r from-transparent via-lens/10 to-transparent mix-blend-screen lg:block" aria-hidden />

      {/* conteúdo */}
      <motion.div style={{ y: textY, opacity: fade }} className="relative z-10 mx-auto flex h-full max-w-site flex-col justify-end px-6 pb-28 sm:px-10 lg:justify-center lg:pb-0">
        <div className="max-w-[820px]">
          <motion.span
            initial={{ opacity: 0, y: 14 }}
            animate={started ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, ease, delay: d(0.3) }}
            className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-[13px] font-medium text-ice/85 backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-lens shadow-[0_0_12px_2px_rgba(38,156,197,.8)]" />
            Sua visão, nossa prioridade
          </motion.span>

          {started && (
            <SplitTitle
              as="h1"
              immediate
              delay={0.45}
              text={'Enxergar bem.\nSentir-se você.'}
              className="text-[clamp(44px,6.4vw,96px)] font-bold leading-[0.98] tracking-tightest [&>span:last-child]:font-light"
            />
          )}
          {!started && <h1 className="invisible text-[clamp(44px,6.4vw,96px)] leading-[0.98]">Enxergar bem. Sentir-se você.</h1>}

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={started ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, ease, delay: d(1) }}
            className="mt-7 max-w-[460px] text-[17px] leading-relaxed text-ice/75"
          >
            Descubra óculos que combinam perfeitamente com sua personalidade, seu estilo e sua visão.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={started ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, ease, delay: d(1.15) }}
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Button size="lg" onClick={() => go('estilo')}>Descubra sua armação</Button>
            <Button size="lg" variant="ghost" className="text-ice" onClick={() => go('essencia')}>Conheça nossa essência</Button>
          </motion.div>
        </div>
      </motion.div>

      {/* rodapé do hero */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={started ? { opacity: 1 } : {}}
        transition={{ duration: 1.2, delay: d(1.5) }}
        className="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-site items-end justify-between px-6 pb-7 sm:px-10"
      >
        <ul className="hidden gap-8 text-[13px] text-ice/60 md:flex">
          {['Curadoria de armações', 'Orientação sobre lentes', 'Ajuste personalizado'].map((t) => (
            <li key={t} className="flex items-center gap-2"><span className="h-px w-5 bg-lens" />{t}</li>
          ))}
        </ul>
        <button onClick={() => go('categorias')} className="group ml-auto flex items-center gap-3 text-[13px] font-medium text-ice/70 hover:text-white" aria-label="Rolar para as categorias">
          Role para explorar
          <span className="relative flex h-12 w-7 justify-center rounded-full border border-white/25">
            <motion.span
              className="mt-2 h-2 w-1 rounded-full bg-ice"
              animate={reduce ? {} : { y: [0, 14, 0], opacity: [1, 0.2, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </span>
        </button>
      </motion.div>
    </section>
  )
}
