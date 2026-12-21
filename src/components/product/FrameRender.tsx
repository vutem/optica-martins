import { useId } from 'react'
import type { Product, Shape, Variant } from '../../data/types'
import { WatchRender } from './WatchRender'

/**
 * Render vetorial de estúdio para armações. Serve de imagem de produto enquanto
 * não houver fotografia própria (campo `images` do produto), mantendo a
 * vitrine coerente, leve e nítida em qualquer resolução.
 */
export type View = 'front' | 'angle' | 'detail'

const LENS: Record<Shape, string> = {
  redondo: 'M76 118a52 52 0 1 0 104 0a52 52 0 1 0 -104 0Z',
  oval: 'M68 118a60 44 0 1 0 120 0a60 44 0 1 0 -120 0Z',
  quadrado: 'M88 70H170Q188 70 188 88V148Q188 166 170 166H88Q70 166 70 148V88Q70 70 88 70Z',
  retangular: 'M78 84H176Q190 84 190 98V142Q190 156 176 156H78Q64 156 64 142V98Q64 84 78 84Z',
  hexagonal: 'M96 70H164L190 118L164 166H96L70 118Z',
  gatinho: 'M54 62C70 76 92 80 120 78C150 76 176 76 190 84C194 116 180 156 134 160C94 164 74 146 68 118C64 96 60 78 54 64Z',
  aviador: 'M70 80C98 70 160 70 188 78C194 100 188 140 162 160C140 176 100 176 84 158C66 138 64 100 70 80Z',
  clubmaster: 'M70 86H188C190 122 178 158 130 160C86 160 70 130 70 86Z',
}

const OUTER_X: Record<Shape, number> = { redondo: 76, oval: 68, quadrado: 70, retangular: 64, hexagonal: 70, gatinho: 56, aviador: 70, clubmaster: 70 }
const INNER_X: Record<Shape, number> = { redondo: 180, oval: 188, quadrado: 188, retangular: 190, hexagonal: 190, gatinho: 188, aviador: 188, clubmaster: 188 }

function strokeFor(p: Product) {
  if (p.material === 'acetato') return 10
  if (p.material === 'misto') return p.shape === 'clubmaster' ? 3 : 7
  return 3.4
}

export function FrameRender({ product, variant, view = 'front', className }: { product: Product; variant?: Variant; view?: View; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const v = variant ?? product.variants[0]
  if (product.category === 'lentes') return <ContactLensRender variant={v} view={view} className={className} uid={uid} />
  if (product.category === 'relogios') return <WatchRender product={product} variant={v} view={view} className={className} uid={uid} />

  const shape = product.shape
  const sw = strokeFor(product)
  const lens = LENS[shape]
  const ox = OUTER_X[shape]
  const ix = INNER_X[shape]
  const isMetal = product.material !== 'acetato'
  const mirror = 'translate(400 0) scale(-1 1)'
  const frameFill = `url(#f${uid})`

  const front = (
    <g>
      {/* lentes */}
      <g>
        <path d={lens} fill={v.lens} />
        <path d={lens} fill={v.lens} transform={mirror} />
        <path d={lens} fill={`url(#s${uid})`} />
        <path d={lens} fill={`url(#s${uid})`} transform={mirror} />
      </g>
      {/* sobrancelha clubmaster */}
      {shape === 'clubmaster' && (
        <>
          <path d="M60 70H192V98C150 92 102 92 60 98Z" fill={frameFill} />
          <path d="M60 70H192V98C150 92 102 92 60 98Z" fill={frameFill} transform={mirror} />
        </>
      )}
      {/* aros */}
      <path d={lens} fill="none" stroke={shape === 'clubmaster' ? v.accent : frameFill} strokeWidth={sw} strokeLinejoin="round" />
      <path d={lens} fill="none" stroke={shape === 'clubmaster' ? v.accent : frameFill} strokeWidth={sw} strokeLinejoin="round" transform={mirror} />
      {/* ponte */}
      <path d={`M${ix - 2} 104Q200 ${isMetal ? 92 : 94} ${402 - ix} 104`} fill="none" stroke={isMetal ? v.accent : frameFill} strokeWidth={isMetal ? 3.4 : sw + 2} strokeLinecap="round" />
      {shape === 'aviador' && <path d="M150 76Q200 70 250 76" fill="none" stroke={v.accent} strokeWidth={3} strokeLinecap="round" />}
      {/* plaquetas para metal */}
      {isMetal && (
        <g fill="rgba(255,255,255,0.55)" stroke="rgba(0,0,0,0.12)" strokeWidth={1}>
          <ellipse cx={ix - 10} cy={140} rx={5} ry={9} />
          <ellipse cx={410 - ix} cy={140} rx={5} ry={9} />
        </g>
      )}
      {/* terminais */}
      <path d={`M${ox + 2} 96L${ox - 24} 92`} stroke={isMetal ? v.accent : frameFill} strokeWidth={isMetal ? 4 : 9} strokeLinecap="round" />
      <path d={`M${400 - ox - 2} 96L${424 - ox} 92`} stroke={isMetal ? v.accent : frameFill} strokeWidth={isMetal ? 4 : 9} strokeLinecap="round" />
      {/* rebites e brilho do acetato */}
      {!isMetal && (
        <g fill={v.accent}>
          <circle cx={ox - 4} cy={88} r={2.4} />
          <circle cx={404 - ox} cy={88} r={2.4} />
        </g>
      )}
      <path d={lens} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1.2} transform="translate(0 -2)" />
    </g>
  )

  return (
    <svg viewBox="0 0 400 240" className={className} role="img" aria-label={`${product.name}, ${v.name}`}>
      <defs>
        <linearGradient id={`f${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={v.frame} />
          <stop offset="0.45" stopColor={v.frame} />
          <stop offset="1" stopColor={v.frame} stopOpacity={0.82} />
        </linearGradient>
        <linearGradient id={`s${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.55} />
          <stop offset="0.28" stopColor="#fff" stopOpacity={0.08} />
          <stop offset="0.55" stopColor="#fff" stopOpacity={0} />
          <stop offset="0.85" stopColor="#fff" stopOpacity={0.12} />
        </linearGradient>
        <filter id={`b${uid}`} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {view === 'front' && (
        <>
          <ellipse cx="200" cy="212" rx="150" ry="9" fill="#000" opacity="0.18" filter={`url(#b${uid})`} />
          <g transform="translate(200 118) scale(1.1) translate(-200 -118)">{front}</g>
        </>
      )}

      {view === 'angle' && (
        <>
          <ellipse cx="210" cy="214" rx="160" ry="10" fill="#000" opacity="0.16" filter={`url(#b${uid})`} />
          {/* haste ao fundo */}
          <path d="M66 96C170 74 300 64 352 70Q372 74 364 98" fill="none" stroke={isMetal ? v.accent : frameFill} strokeWidth={isMetal ? 3.2 : 7} strokeLinecap="round" opacity={0.9} />
          <g transform="matrix(0.84 0.07 -0.04 1.04 40 -10)">{front}</g>
          {/* haste próxima */}
          <path d="M370 110C352 140 336 170 322 196" fill="none" stroke={isMetal ? v.accent : frameFill} strokeWidth={isMetal ? 3.4 : 8} strokeLinecap="round" />
        </>
      )}

      {view === 'detail' && <g transform="translate(200 120) scale(1.75) translate(-200 -112)">{front}</g>}
    </svg>
  )
}

function ContactLensRender({ variant, view, className, uid }: { variant: Variant; view: View; className?: string; uid: string }) {
  const tilt = view === 'angle' ? -14 : 0
  const scale = view === 'detail' ? 1.7 : 1
  return (
    <svg viewBox="0 0 400 240" className={className} role="img" aria-label="Lente de contato">
      <defs>
        <radialGradient id={`c${uid}`} cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity={0.9} />
          <stop offset="0.6" stopColor={variant.frame} />
          <stop offset="1" stopColor="#1B7598" stopOpacity={0.55} />
        </radialGradient>
        <filter id={`cb${uid}`}>
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <g transform={`translate(200 130) scale(${scale}) rotate(${tilt}) translate(-200 -130)`}>
        <ellipse cx="200" cy="196" rx="120" ry="12" fill="#0b3a50" opacity="0.18" filter={`url(#cb${uid})`} />
        <path d="M90 150C90 90 140 62 200 62C260 62 310 90 310 150" fill={`url(#c${uid})`} opacity="0.55" />
        <ellipse cx="200" cy="150" rx="110" ry="22" fill="rgba(255,255,255,0.35)" stroke="rgba(38,156,197,0.75)" strokeWidth="2.5" />
        <path d="M120 112C140 84 172 74 204 74" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        <path d="M96 168C120 186 280 186 304 168" fill="none" stroke="rgba(38,156,197,0.3)" strokeWidth="2" />
      </g>
    </svg>
  )
}

/** Fundo de estúdio por categoria, em CSS, para dar profundidade ao render. */
export const studioBg: Record<string, string> = {
  grau: 'radial-gradient(120% 90% at 50% 10%, #FFFFFF 0%, #EEEDE8 55%, #DCDBD5 100%)',
  sol: 'radial-gradient(120% 90% at 50% 10%, #F7F2EA 0%, #E9E1D4 55%, #D6CBB9 100%)',
  lentes: 'radial-gradient(120% 90% at 50% 10%, #FFFFFF 0%, #E4EEF3 55%, #C9DDE7 100%)',
  relogios: 'radial-gradient(120% 90% at 50% 10%, #4A4C52 0%, #2E3035 50%, #1A1B1E 100%)',
}
