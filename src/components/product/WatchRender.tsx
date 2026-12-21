import type { Product, Variant } from '../../data/types'
import type { View } from './FrameRender'

/** Render vetorial de estúdio para relógios (caixa, mostrador, ponteiros às 10:10). */
export function WatchRender({ product, variant, view, className, uid }: { product: Product; variant: Variant; view: View; className?: string; uid: string }) {
  const square = product.shape === 'quadrado'
  const sport = product.strap === 'silicone'
  const v = variant
  const strap = product.strap ?? 'aço'

  const strapPath = (top: boolean) => {
    const y0 = top ? -20 : 166
    const y1 = top ? 74 : 260
    return top ? `M170 ${y0}H230L226 ${y1}H174Z` : `M174 ${y0}H226L230 ${y1}H170Z`
  }

  const strapDetail = (top: boolean) => {
    const ys = top ? [0, 16, 32, 48, 64] : [176, 192, 208, 224, 240]
    if (strap === 'aço' || strap === 'malha')
      return ys.map((y) => <line key={y} x1="172" x2="228" y1={y} y2={y} stroke="rgba(0,0,0,.22)" strokeWidth="1.2" />)
    if (strap === 'couro')
      return (
        <>
          <path d={top ? 'M178 -10L180 70' : 'M180 170L178 250'} stroke="rgba(255,255,255,.35)" strokeWidth="1" strokeDasharray="3 4" />
          <path d={top ? 'M222 -10L220 70' : 'M220 170L222 250'} stroke="rgba(255,255,255,.35)" strokeWidth="1" strokeDasharray="3 4" />
        </>
      )
    return ys.slice(1, 4).map((y) => <ellipse key={y} cx="200" cy={y} rx="3.5" ry="2" fill="rgba(0,0,0,.35)" />)
  }

  const markers = Array.from({ length: 12 }).map((_, i) => {
    const long = i % 3 === 0
    return (
      <line key={i} x1="200" x2="200" y1={square ? 76 : 70} y2={(square ? 76 : 70) + (long ? 11 : 6)} stroke={lightDial(v.lens) ? '#2A2B2F' : '#F5F4F0'} strokeWidth={long ? 3 : 1.6} strokeLinecap="round" transform={`rotate(${i * 30} 200 120)`} />
    )
  })
  const handColor = lightDial(v.lens) ? '#1A1B1E' : '#F5F4F0'

  const body = (
    <g>
      {/* pulseiras */}
      <path d={strapPath(true)} fill={`url(#ws${uid})`} />
      <path d={strapPath(false)} fill={`url(#ws${uid})`} />
      {strapDetail(true)}
      {strapDetail(false)}
      {/* coroa */}
      <rect x={square ? 262 : 258} y="112" width="12" height="16" rx="3" fill={`url(#wc${uid})`} />
      {/* caixa */}
      {square ? <rect x="138" y="58" width="124" height="124" rx="22" fill={`url(#wc${uid})`} /> : <circle cx="200" cy="120" r="66" fill={`url(#wc${uid})`} />}
      {sport && !square && (
        <g>
          <circle cx="200" cy="120" r="60" fill="#18191C" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1="200" x2="200" y1="62" y2="67" stroke="#F5F4F0" strokeOpacity=".7" strokeWidth="1.5" transform={`rotate(${i * 30} 200 120)`} />
          ))}
        </g>
      )}
      {/* mostrador */}
      {square ? <rect x="148" y="68" width="104" height="104" rx="14" fill={`url(#wd${uid})`} /> : <circle cx="200" cy="120" r={sport ? 50 : 56} fill={`url(#wd${uid})`} />}
      {markers}
      <text x="200" y="104" textAnchor="middle" fontSize="6.5" fontWeight="700" letterSpacing="2" fill={handColor} opacity=".75" fontFamily="Manrope, sans-serif">MARTINS</text>
      {/* ponteiros 10:10 */}
      <line x1="200" y1="120" x2="200" y2={square ? 88 : 84} stroke={handColor} strokeWidth="3.4" strokeLinecap="round" transform="rotate(-55 200 120)" />
      <line x1="200" y1="120" x2="200" y2={square ? 78 : 72} stroke={handColor} strokeWidth="2.4" strokeLinecap="round" transform="rotate(60 200 120)" />
      <line x1="200" y1="132" x2="200" y2={square ? 80 : 74} stroke="#269CC5" strokeWidth="1.2" strokeLinecap="round" transform="rotate(170 200 120)" />
      <circle cx="200" cy="120" r="3.4" fill="#269CC5" />
      {/* reflexo do vidro */}
      {square ? (
        <path d="M150 70H246Q206 96 152 128Z" fill="#fff" opacity=".1" />
      ) : (
        <path d="M152 92A56 56 0 0 1 236 80Q200 92 160 128A56 56 0 0 1 152 92Z" fill="#fff" opacity=".12" />
      )}
    </g>
  )

  return (
    <svg viewBox="0 0 400 240" className={className} role="img" aria-label={`${product.name}, ${v.name}`}>
      <defs>
        <linearGradient id={`wc${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".18" stopColor={v.frame} />
          <stop offset=".7" stopColor={v.frame} />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </linearGradient>
        <radialGradient id={`wd${uid}`} cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor={v.lens} />
          <stop offset=".75" stopColor={v.lens} />
          <stop offset="1" stopColor="#000" stopOpacity=".6" />
        </radialGradient>
        <linearGradient id={`ws${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".35" />
          <stop offset=".12" stopColor={v.accent} />
          <stop offset=".5" stopColor={v.accent} />
          <stop offset=".88" stopColor={v.accent} />
          <stop offset="1" stopColor="#000" stopOpacity=".35" />
        </linearGradient>
        <filter id={`wb${uid}`} x="-30%" y="-50%" width="160%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      {view === 'front' && (
        <>
          <ellipse cx="206" cy="196" rx="70" ry="10" fill="#000" opacity=".35" filter={`url(#wb${uid})`} />
          <g transform="translate(200 120) scale(1.18) translate(-200 -120)">{body}</g>
        </>
      )}
      {view === 'angle' && (
        <>
          <ellipse cx="214" cy="200" rx="80" ry="10" fill="#000" opacity=".35" filter={`url(#wb${uid})`} />
          <g transform="translate(200 120) scale(1.12) translate(-200 -120)"><g transform="matrix(.86 .1 -.18 .92 60 -4)">{body}</g></g>
        </>
      )}
      {view === 'detail' && <g transform="translate(200 120) scale(1.9) translate(-200 -120)">{body}</g>}
    </svg>
  )
}

function lightDial(c: string) {
  const m = c.match(/^#([0-9a-f]{6})$/i)
  if (!m) return false
  const n = parseInt(m[1], 16)
  const l = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)
  return l > 150
}
