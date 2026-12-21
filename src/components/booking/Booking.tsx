import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, CalendarCheck, Check, ChevronLeft, ChevronRight, Clock, Loader2, MessageCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { contactChannelLabel, site, whatsappLink } from '../../config/site'
import { scheduleConfig, services, type ServiceId } from '../../config/schedule'
import { cn, isoDate } from '../../lib/format'
import { ease } from '../../lib/motion'
import { bookableDays, createBooking, getSlots, hasTimeLeft, SlotTakenError, type Booking as TBooking, type Slot } from '../../services/bookings'
import { Button } from '../ui/Button'
import { Eyebrow, SplitTitle } from '../ui/Reveal'

const STEPS = ['Serviço', 'Data', 'Horário', 'Seus dados', 'Confirmação']
const WEEK = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const fmtLong = (d: Date) => d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
const maskPhone = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export function Booking() {
  const [step, setStep] = useState(0)
  const [service, setService] = useState<ServiceId | null>(null)
  const [date, setDate] = useState<Date | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', phone: '', email: '', notes: '', consent: false })
  const [touched, setTouched] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<TBooking | null>(null)

  const svc = services.find((s) => s.id === service)
  const errors = {
    name: form.name.trim().length < 3 ? 'Informe seu nome completo.' : '',
    phone: form.phone.replace(/\D/g, '').length < 10 ? 'Informe um telefone com DDD.' : '',
    email: form.email && !/^\S+@\S+\.\S+$/.test(form.email) ? 'E-mail inválido.' : '',
    consent: !form.consent ? 'Precisamos do seu consentimento para contato.' : '',
  }
  const formOk = !Object.values(errors).some(Boolean)

  const canNext = [!!service, !!date, !!time, formOk, true][step]

  const next = () => {
    if (step === 3 && !formOk) {
      setTouched(true)
      return
    }
    setStep((s) => Math.min(s + 1, 4))
  }

  const submit = async () => {
    if (!service || !date || !time) return
    setSending(true)
    setError(null)
    try {
      const b = await createBooking({ service, date: isoDate(date), time, name: form.name.trim(), phone: form.phone, email: form.email.trim(), notes: form.notes.trim() })
      setDone(b)
    } catch (e) {
      if (e instanceof SlotTakenError) {
        setError(e.message)
        setTime(null)
        setStep(2)
      } else setError('Não foi possível enviar agora. Tente novamente em instantes.')
    } finally {
      setSending(false)
    }
  }

  const reset = () => {
    setDone(null)
    setStep(0)
    setService(null)
    setDate(null)
    setTime(null)
    setForm({ name: '', phone: '', email: '', notes: '', consent: false })
    setTouched(false)
  }

  return (
    <section id="agendar" className="relative bg-[#EDECE7] py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-site px-5 sm:px-10">
        <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Agendamento</Eyebrow>
            <SplitTitle text={'Reserve seu horário\nem poucos passos.'} className="mt-5 text-[clamp(34px,4.6vw,62px)] font-bold leading-[1.03] tracking-tightest" />
          </div>
          <p className="text-[16px] leading-relaxed text-graphite lg:col-span-4 lg:col-start-9">
            Escolha o atendimento, o dia e o horário livre. A equipe confirma sua solicitação pelo contato informado.
          </p>
        </div>

        <div className="grid overflow-hidden rounded-[32px] bg-white shadow-[0_40px_120px_-60px_rgba(17,18,20,0.45)] ring-1 ring-ink/5 lg:grid-cols-12">
          {/* resumo */}
          <aside className="relative bg-ink p-7 text-ice sm:p-10 lg:col-span-4">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_100%_0%,rgba(38,156,197,.25),transparent_70%)]" />
            <ol className="relative flex gap-2 lg:flex-col lg:gap-0" aria-label="Etapas">
              {STEPS.map((s, i) => {
                const state = done ? 'done' : i < step ? 'done' : i === step ? 'now' : 'next'
                return (
                  <li key={s} className="flex flex-1 items-center gap-3 lg:py-3">
                    <button
                      disabled={!!done || i > step}
                      onClick={() => setStep(i)}
                      className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold transition-all duration-500', state === 'done' && 'bg-lens text-white', state === 'now' && 'bg-ice text-ink', state === 'next' && 'bg-white/5 text-ice/40 ring-1 ring-white/10')}
                      aria-current={state === 'now' ? 'step' : undefined}
                      aria-label={s}
                    >
                      {state === 'done' ? <Check className="h-4 w-4" /> : i + 1}
                    </button>
                    <span className={cn('hidden text-[15px] font-medium lg:block', state === 'next' ? 'text-ice/40' : 'text-ice')}>{s}</span>
                  </li>
                )
              })}
            </ol>
            <div className="relative mt-8 space-y-4 border-t border-white/10 pt-8 text-sm">
              <SummaryRow label="Atendimento" value={svc ? `${svc.name} · ${svc.duration} min` : 'A escolher'} />
              <SummaryRow label="Data" value={date ? fmtLong(date) : 'A escolher'} />
              <SummaryRow label="Horário" value={time ?? 'A escolher'} />
            </div>
          </aside>

          {/* etapa */}
          <div className="relative min-h-[560px] p-6 sm:p-10 lg:col-span-8">
            <AnimatePresence mode="wait">
              {done ? (
                <Success key="ok" booking={done} serviceName={svc?.name ?? ''} onReset={reset} />
              ) : (
                <motion.div key={step} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.45, ease }}>
                  {error && <p role="alert" className="mb-5 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 ring-1 ring-amber-200">{error}</p>}
                  {step === 0 && (
                    <StepWrap title="Qual atendimento você procura?">
                      <div className="grid gap-3 sm:grid-cols-2">
                        {services.map((s) => (
                          <button
                            key={s.id}
                            onClick={() => {
                              setService(s.id)
                              setTime(null)
                              setStep(1)
                            }}
                            aria-pressed={service === s.id}
                            className={cn('group rounded-[20px] p-5 text-left ring-1 transition-all duration-300', service === s.id ? 'bg-ink text-ice ring-ink' : 'ring-ink/10 hover:ring-ink/30')}
                          >
                            <span className="flex items-center justify-between">
                              <span className="font-semibold">{s.name}</span>
                              <span className={cn('flex items-center gap-1 text-xs', service === s.id ? 'text-ice/60' : 'text-mist')}><Clock className="h-3.5 w-3.5" />{s.duration} min</span>
                            </span>
                            <span className={cn('mt-2 block text-sm leading-relaxed', service === s.id ? 'text-ice/70' : 'text-graphite')}>{s.description}</span>
                          </button>
                        ))}
                      </div>
                    </StepWrap>
                  )}
                  {step === 1 && (
                    <StepWrap title="Escolha uma data">
                      <Calendar
                        service={service ?? 'avaliacao'}
                        value={date}
                        onChange={(d) => {
                          setDate(d)
                          setTime(null)
                          setStep(2)
                        }}
                      />
                    </StepWrap>
                  )}
                  {step === 2 && service && date && (
                    <StepWrap title={`Horários em ${fmtLong(date)}`}>
                      <Times date={date} service={service} value={time} onChange={(t) => { setTime(t); setError(null) }} />
                    </StepWrap>
                  )}
                  {step === 3 && (
                    <StepWrap title="Seus dados">
                      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); next() }} noValidate>
                        <Field id="bk-name" label="Nome completo" error={touched ? errors.name : ''} className="sm:col-span-2">
                          <input id="bk-name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
                        </Field>
                        <Field id="bk-phone" label="Telefone / WhatsApp" error={touched ? errors.phone : ''}>
                          <input id="bk-phone" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: maskPhone(e.target.value) })} className="input" placeholder="(00) 00000-0000" />
                        </Field>
                        <Field id="bk-email" label="E-mail (opcional)" error={touched ? errors.email : ''}>
                          <input id="bk-email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" />
                        </Field>
                        <Field id="bk-notes" label="Observações (opcional)" className="sm:col-span-2">
                          <textarea id="bk-notes" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input h-auto py-3" placeholder="Ex.: trago minha receita, procuro multifocal…" />
                        </Field>
                        <label className="flex items-start gap-3 text-sm text-graphite sm:col-span-2">
                          <input id="bk-consent" type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-0.5 h-5 w-5 accent-[#269CC5]" />
                          <span>
                            Autorizo o contato da {site.name} para confirmar este agendamento, conforme a política de privacidade.
                            {touched && errors.consent && <span className="mt-1 block text-red-600">{errors.consent}</span>}
                          </span>
                        </label>
                        <button type="submit" className="hidden" />
                      </form>
                    </StepWrap>
                  )}
                  {step === 4 && svc && date && time && (
                    <StepWrap title="Confira e confirme">
                      <dl className="grid gap-px overflow-hidden rounded-[20px] bg-ink/10 ring-1 ring-ink/10 sm:grid-cols-2">
                        {[
                          ['Atendimento', svc.name],
                          ['Duração', `${svc.duration} minutos`],
                          ['Data', fmtLong(date)],
                          ['Horário', time],
                          ['Nome', form.name],
                          ['Contato', [form.phone, form.email].filter(Boolean).join(' · ')],
                        ].map(([k, v]) => (
                          <div key={k} className="bg-white p-5">
                            <dt className="text-xs font-medium text-mist">{k}</dt>
                            <dd className="mt-1 font-semibold first-letter:uppercase">{v}</dd>
                          </div>
                        ))}
                      </dl>
                      <Button size="lg" className="mt-8 w-full sm:w-auto" disabled={sending} onClick={submit} icon={sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarCheck className="h-4 w-4" />}>
                        {sending ? 'Enviando…' : 'Confirmar solicitação'}
                      </Button>
                    </StepWrap>
                  )}

                  {step > 0 && step < 4 && (
                    <div className="mt-10 flex items-center justify-between border-t border-ink/10 pt-6">
                      <button onClick={() => setStep((s) => s - 1)} className="flex items-center gap-2 text-sm font-semibold text-graphite hover:text-ink">
                        <ArrowLeft className="h-4 w-4" /> Voltar
                      </button>
                      <Button variant="dark" onClick={next} disabled={step !== 3 && !canNext}>Continuar</Button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-ice/50">{label}</span>
      <span className="text-right font-semibold first-letter:uppercase">{value}</span>
    </div>
  )
}

function StepWrap({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-6 text-2xl font-semibold tracking-tight first-letter:uppercase">{title}</h3>
      {children}
    </div>
  )
}

function Field({ id, label, error, className, children }: { id: string; label: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  )
}

function Calendar({ value, onChange, service }: { value: Date | null; onChange: (d: Date) => void; service: ServiceId }) {
  const days = useMemo(() => bookableDays(), [])
  const first = days[0]
  const last = days[days.length - 1]
  const [cursor, setCursor] = useState(new Date(first.getFullYear(), first.getMonth(), 1))
  const monthDays = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
  const lead = cursor.getDay()
  const canPrev = cursor > new Date(first.getFullYear(), first.getMonth(), 1)
  const canNext = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1) <= last

  return (
    <div className="max-w-[520px]">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-lg font-semibold capitalize">{cursor.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</p>
        <div className="flex gap-2">
          <button disabled={!canPrev} onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-ink/10 hover:ring-ink/30 disabled:opacity-30" aria-label="Mês anterior"><ChevronLeft className="h-5 w-5" /></button>
          <button disabled={!canNext} onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-ink/10 hover:ring-ink/30 disabled:opacity-30" aria-label="Próximo mês"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-mist">
        {WEEK.map((w, i) => <span key={i} className="py-2">{w}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: lead }).map((_, i) => <span key={'l' + i} />)}
        {Array.from({ length: monthDays }).map((_, i) => {
          const d = new Date(cursor.getFullYear(), cursor.getMonth(), i + 1)
          const inRange = d >= first && d <= last
          const ok = inRange && hasTimeLeft(d, service)
          const sel = value && isoDate(value) === isoDate(d)
          const today = isoDate(d) === isoDate(new Date())
          return (
            <button
              key={i}
              disabled={!ok}
              onClick={() => onChange(d)}
              aria-pressed={!!sel}
              aria-label={fmtLong(d)}
              className={cn(
                'relative aspect-square rounded-2xl text-[15px] font-semibold tabular-nums transition-all duration-300',
                sel ? 'bg-lens text-white shadow-[0_10px_30px_-10px_rgba(38,156,197,.8)]' : ok ? 'hover:bg-ink hover:text-ice' : 'text-ink/20 line-through decoration-ink/10',
              )}
            >
              {i + 1}
              {today && <span className={cn('absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full', sel ? 'bg-white' : 'bg-lens')} />}
            </button>
          )
        })}
      </div>
      <p className="mt-4 text-xs text-mist">Datas riscadas: loja fechada ou fora do período de agendamento ({scheduleConfig.daysAhead} dias).</p>
    </div>
  )
}

function Times({ date, service, value, onChange }: { date: Date; service: ServiceId; value: string | null; onChange: (t: string) => void }) {
  const [slots, setSlots] = useState<Slot[] | null>(null)
  useEffect(() => {
    let live = true
    setSlots(null)
    getSlots(date, service).then((s) => live && setSlots(s)).catch(() => live && setSlots([]))
    return () => {
      live = false
    }
  }, [date, service])

  if (!slots) return <div className="flex items-center gap-2 text-graphite"><Loader2 className="h-4 w-4 animate-spin" /> Consultando disponibilidade…</div>
  const free = slots.filter((s) => s.available)
  if (!free.length) return <p className="text-graphite">Não há horários livres neste dia. Volte e escolha outra data.</p>
  const groups = [
    { label: 'Manhã', items: slots.filter((s) => s.time < '12:00') },
    { label: 'Tarde', items: slots.filter((s) => s.time >= '12:00') },
  ].filter((g) => g.items.length)

  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <div key={g.label}>
          <p className="mb-3 text-sm font-semibold text-graphite">{g.label}</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {g.items.map((s) => (
              <button
                key={s.time}
                disabled={!s.available}
                onClick={() => onChange(s.time)}
                aria-pressed={value === s.time}
                className={cn(
                  'h-12 rounded-full text-sm font-semibold tabular-nums ring-1 transition-all duration-300',
                  value === s.time ? 'bg-lens text-white ring-lens' : s.available ? 'ring-ink/10 hover:bg-ink hover:text-ice hover:ring-ink' : 'text-ink/25 line-through ring-ink/5',
                )}
              >
                {s.time}
              </button>
            ))}
          </div>
        </div>
      ))}
      <p className="text-xs text-mist">{free.length} horários livres. Horários riscados já estão reservados.</p>
    </div>
  )
}

function Success({ booking, serviceName, onReset }: { booking: TBooking; serviceName: string; onReset: () => void }) {
  const [y, m, d] = booking.date.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const msg = `Olá! Acabei de solicitar um agendamento pelo site.\nProtocolo: ${booking.code}\n${serviceName} em ${fmtLong(date)}, às ${booking.time}.\nNome: ${booking.name}`
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease }} className="flex h-full flex-col items-center justify-center py-8 text-center">
      <div className="relative grid h-24 w-24 place-items-center">
        <motion.span className="absolute inset-0 rounded-full bg-lens/15" initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ duration: 0.9, ease }} />
        <motion.svg viewBox="0 0 52 52" className="relative h-14 w-14">
          <motion.circle cx="26" cy="26" r="24" fill="none" stroke="#269CC5" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
          <motion.path d="M15 27l7 7 15-16" fill="none" stroke="#269CC5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.5 }} />
        </motion.svg>
      </div>
      <h3 className="mt-6 text-3xl font-bold tracking-tight">Solicitação recebida</h3>
      <p className="mt-3 max-w-[440px] text-graphite">
        {serviceName}, <span className="first-letter:lowercase">{fmtLong(date)}</span>, às {booking.time}. A equipe vai confirmar pelo telefone informado.
      </p>
      <p className="mt-5 rounded-full bg-ice px-5 py-2.5 text-sm">Protocolo <strong className="tabular-nums tracking-wider">{booking.code}</strong></p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <a href={whatsappLink(msg)} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-ice hover:bg-ink-700">
          <MessageCircle className="h-4 w-4" /> Avisar pelo {contactChannelLabel}
        </a>
        <button onClick={onReset} className="h-12 rounded-full px-6 text-sm font-semibold ring-1 ring-ink/15 hover:ring-ink/40">Novo agendamento</button>
      </div>
    </motion.div>
  )
}
