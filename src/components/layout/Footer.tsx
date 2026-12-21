import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useRef } from 'react'
import { contactChannelLabel, site, whatsappLink } from '../../config/site'
import { useRouter } from '../../lib/router'
import { useGo } from '../../lib/useGo'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'
import { InstagramIcon } from '../ui/BrandIcons'
import { NAV } from './Header'

export function Footer() {
  const go = useGo()
  const { navigate } = useRouter()
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['6%', '0%'])

  return (
    <footer id="contato" className="relative overflow-hidden bg-ink text-ice">
      {/* chamada final */}
      <div ref={ref} className="relative border-b border-white/10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_120%,rgba(38,156,197,.35),transparent_70%)]" />
        <div className="relative mx-auto max-w-site px-5 py-24 sm:px-10 sm:py-32">
          <motion.p style={{ x }} className="text-[clamp(44px,8.4vw,128px)] font-bold leading-[0.95] tracking-tightest">
            Veja o mundo com
            <br />
            <span className="font-light text-ice/80">uma nova perspectiva.</span>
          </motion.p>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={() => go('agendar')}>Agendar avaliação</Button>
            <a href={whatsappLink(`Olá, ${site.name}! Gostaria de mais informações.`)} target="_blank" rel="noreferrer" className="inline-flex h-14 items-center justify-center gap-2.5 rounded-full border border-white/20 px-7 text-[15px] font-semibold hover:border-white/50">
              <MessageCircle className="h-4 w-4" /> Falar pelo {contactChannelLabel}
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-site gap-12 px-5 py-16 sm:px-10 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo />
          <p className="mt-6 max-w-[340px] text-[15px] leading-relaxed text-ice/60">{site.about}</p>
          <div className="mt-6 flex gap-2">
            <a href={site.instagram.url} target="_blank" rel="noreferrer" aria-label="Instagram" className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-white/15 hover:bg-white hover:text-ink">
              <InstagramIcon className="h-[18px] w-[18px]" />
            </a>
            <a href={whatsappLink(`Olá, ${site.name}!`)} target="_blank" rel="noreferrer" aria-label={contactChannelLabel} className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-white/15 hover:bg-white hover:text-ink">
              <MessageCircle className="h-[18px] w-[18px]" />
            </a>
          </div>
        </div>

        <FooterCol title="Navegação" className="lg:col-span-2">
          {NAV.filter((n) => !n.category && n.section !== 'relogios').map((n) => (
            <li key={n.label}><button onClick={() => go(n.section)} className="hover:text-white">{n.label}</button></li>
          ))}
        </FooterCol>
        <FooterCol title="Categorias" className="lg:col-span-2">
          {NAV.filter((n) => n.category).map((n) => (
            <li key={n.label}><button onClick={() => go(n.section, n.category)} className="hover:text-white">{n.label}</button></li>
          ))}
          <li><button onClick={() => go('relogios')} className="hover:text-white">Relógios</button></li>
          <li><button onClick={() => go('estilo')} className="hover:text-white">Descubra seu estilo</button></li>
        </FooterCol>
        <FooterCol title="Contato" className="lg:col-span-2">
          <li>
            <a href={site.instagram.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white"><InstagramIcon className="h-4 w-4" />@{site.instagram.handle}</a>
          </li>
          {site.whatsapp && <li><a href={whatsappLink('Olá!')} className="flex items-center gap-2 hover:text-white"><MessageCircle className="h-4 w-4" />WhatsApp</a></li>}
          {site.phone && <li className="flex items-center gap-2"><Phone className="h-4 w-4" />{site.phone}</li>}
          {site.email && <li className="flex items-center gap-2"><Mail className="h-4 w-4" />{site.email}</li>}
          {site.address.length > 0 ? (
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /><span>{site.address.map((l) => <span key={l} className="block">{l}</span>)}{site.mapsUrl && <a href={site.mapsUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-lens">Ver no mapa <ArrowUpRight className="h-3.5 w-3.5" /></a>}</span></li>
          ) : (
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />Endereço e rota pelo Instagram</li>
          )}
        </FooterCol>
        <FooterCol title="Horários" className="lg:col-span-2">
          {site.hours.map((h) => (
            <li key={h.label} className="flex flex-col"><span className="text-ice/40">{h.label}</span>{h.value}</li>
          ))}
        </FooterCol>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-site flex-col gap-4 px-5 py-6 text-[13px] text-ice/45 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <p>© {new Date().getFullYear()} {site.name}. Todos os direitos reservados.</p>
          <div className="flex gap-6">
            <button onClick={() => navigate({ name: 'privacy' })} className="hover:text-white">Política de privacidade</button>
            <button onClick={() => navigate({ name: 'terms' })} className="hover:text-white">Termos de uso</button>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="text-sm font-semibold text-ice">{title}</p>
      <ul className="mt-5 space-y-3 text-[14.5px] text-ice/60">{children}</ul>
    </div>
  )
}
