import { site } from '../config/site'

export const brl = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })

export function installments(price: number) {
  const { max, minValue } = site.installments
  const n = Math.min(max, Math.floor(price / minValue))
  if (n < 2) return null
  return { n, value: price / n }
}

export const pad = (n: number) => String(n).padStart(2, '0')

/** Data local no formato YYYY-MM-DD (nunca UTC). */
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
export const fromMinutes = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
