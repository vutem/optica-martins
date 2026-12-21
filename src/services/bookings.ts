import { scheduleConfig, services, type ServiceId } from '../config/schedule'
import { fromMinutes, isoDate, toMinutes } from '../lib/format'
import { load, save } from '../lib/storage'
import { supabase } from './supabase'

export interface BookingInput {
  service: ServiceId
  date: string // YYYY-MM-DD
  time: string // HH:MM
  name: string
  phone: string
  email: string
  notes: string
}

export interface Booking extends BookingInput {
  id: string
  code: string
  status: 'pendente' | 'confirmado' | 'cancelado'
  createdAt: string
}

export class SlotTakenError extends Error {
  constructor() {
    super('Este horário acabou de ser reservado. Escolha outro, por favor.')
  }
}

const LS_KEY = 'om.bookings.v1'
const duration = (s: ServiceId) => services.find((x) => x.id === s)?.duration ?? scheduleConfig.slotMinutes

/** Intervalos ocupados [início, fim) em minutos para uma data. */
async function busyRanges(date: string): Promise<[number, number][]> {
  if (supabase) {
    const { data, error } = await supabase.rpc('busy_slots', { p_date: date })
    if (error) throw error
    return (data as { start_min: number; end_min: number }[]).map((r) => [r.start_min, r.end_min])
  }
  return load<Booking[]>(LS_KEY, [])
    .filter((b) => b.date === date && b.status !== 'cancelado')
    .map((b) => [toMinutes(b.time), toMinutes(b.time) + duration(b.service)])
}

export function isOpenDay(d: Date) {
  const key = isoDate(d)
  if (scheduleConfig.closedDates.includes(key)) return false
  return (scheduleConfig.openingHours[d.getDay()] ?? []).length > 0
}

export function bookableDays(from = new Date()): Date[] {
  const out: Date[] = []
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  for (let i = 0; i <= scheduleConfig.daysAhead; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    out.push(d)
  }
  return out
}

export interface Slot {
  time: string
  available: boolean
}

/** Gera os horários do dia respeitando expediente, antecedência e reservas existentes. */
export async function getSlots(date: Date, service: ServiceId): Promise<Slot[]> {
  const ranges = scheduleConfig.openingHours[date.getDay()] ?? []
  if (!isOpenDay(date)) return []
  const dur = duration(service)
  const busy = await busyRanges(isoDate(date))
  const now = new Date()
  const isToday = isoDate(now) === isoDate(date)
  const nowMin = now.getHours() * 60 + now.getMinutes() + scheduleConfig.minLeadMinutes

  const slots: Slot[] = []
  for (const [a, b] of ranges) {
    for (let t = toMinutes(a); t + dur <= toMinutes(b); t += scheduleConfig.slotMinutes) {
      const overlaps = busy.some(([s, e]) => t < e && t + dur > s)
      const past = isToday && t < nowMin
      slots.push({ time: fromMinutes(t), available: !overlaps && !past })
    }
  }
  return slots
}

const makeCode = () => 'OM-' + Math.random().toString(36).slice(2, 6).toUpperCase() + Date.now().toString(36).slice(-2).toUpperCase()

/**
 * Cria a solicitação. A checagem de conflito acontece de novo no momento da
 * gravação: no Supabase, pela função `create_booking` com bloqueio e
 * restrição de exclusão; localmente, relendo as reservas antes de salvar.
 */
export async function createBooking(input: BookingInput): Promise<Booking> {
  const dur = duration(input.service)
  if (supabase) {
    const { data, error } = await supabase.rpc('create_booking', {
      p_service: input.service,
      p_date: input.date,
      p_time: input.time,
      p_duration: dur,
      p_name: input.name,
      p_phone: input.phone,
      p_email: input.email,
      p_notes: input.notes,
    })
    if (error) {
      if (error.code === '23P01' || /conflict|ocupado/i.test(error.message)) throw new SlotTakenError()
      throw error
    }
    const r = data as { id: string; code: string; created_at: string }
    return { ...input, id: r.id, code: r.code, status: 'pendente', createdAt: r.created_at }
  }

  const all = load<Booking[]>(LS_KEY, [])
  const t = toMinutes(input.time)
  const clash = all.some(
    (b) => b.date === input.date && b.status !== 'cancelado' && t < toMinutes(b.time) + duration(b.service) && t + dur > toMinutes(b.time),
  )
  if (clash) throw new SlotTakenError()
  const booking: Booking = { ...input, id: crypto.randomUUID?.() ?? String(Date.now()), code: makeCode(), status: 'pendente', createdAt: new Date().toISOString() }
  save(LS_KEY, [...all, booking])
  return booking
}

/** Se ainda há expediente útil no dia (para hoje, considera a antecedência mínima). */
export function hasTimeLeft(d: Date, service: ServiceId) {
  if (!isOpenDay(d)) return false
  const now = new Date()
  if (isoDate(now) !== isoDate(d)) return true
  const nowMin = now.getHours() * 60 + now.getMinutes() + scheduleConfig.minLeadMinutes
  return (scheduleConfig.openingHours[d.getDay()] ?? []).some(([, b]) => toMinutes(b) - duration(service) >= nowMin)
}
