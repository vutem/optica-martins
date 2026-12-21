import { AnimatePresence, motion } from 'framer-motion'
import { Heart, MessageCircle, Minus, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { contactChannelLabel, site } from '../../config/site'
import { brl, cn, installments } from '../../lib/format'
import { ease } from '../../lib/motion'
import { useRouter } from '../../lib/router'
import { useGo } from '../../lib/useGo'
import { checkoutLink, recordOrder } from '../../services/orders'
import { supabase } from '../../services/supabase'
import { useShop } from '../../store/shop'
import { ProductImage } from '../product/ProductCard'
import { ProductBuyBox } from '../product/ProductBuyBox'
import { Button } from '../ui/Button'
import { Drawer } from '../ui/Drawer'

export function Panels() {
  return (
    <>
      <CartPanel />
      <FavoritesPanel />
      <SearchPanel />
      <AccountPanel />
      <QuickView />
      <Toast />
    </>
  )
}

function CartPanel() {
  const { panel, openPanel, cart, updateQty, removeFromCart, products } = useShop()
  const { navigate } = useRouter()
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const inst = installments(total)


  return (
    <Drawer
      open={panel === 'cart'}
      onClose={() => openPanel(null)}
      title={`Sacola (${cart.reduce((s, i) => s + i.qty, 0)})`}
      footer={
        cart.length > 0 && (
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-graphite">Subtotal</span>
              <span className="text-2xl font-bold tabular-nums">{brl(total)}</span>
            </div>
            {inst && <p className="mt-1 text-right text-sm text-graphite">ou {inst.n}× de {brl(inst.value)} sem juros</p>}
            <a href={checkoutLink(cart)} target="_blank" rel="noreferrer" onClick={() => recordOrder(cart)} className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-lens text-[15px] font-semibold text-white transition hover:bg-lens-dark">
              <MessageCircle className="h-4 w-4" /> Finalizar pelo {contactChannelLabel}
            </a>
            <p className="mt-3 text-center text-xs text-mist">A equipe confirma disponibilidade, lentes e forma de pagamento com você.</p>
          </div>
        )
      }
    >
      {cart.length === 0 ? (
        <Empty icon={ShoppingBag} title="Sua sacola está vazia" text="Explore a coleção e adicione os modelos que você quer experimentar." />
      ) : (
        <ul className="divide-y divide-ink/10">
          {cart.map((i) => {
            const p = products.find((x) => x.id === i.productId)
            const vi = Math.max(0, p?.variants.findIndex((v) => v.id === i.variantId) ?? 0)
            return (
              <li key={i.key} className="flex gap-4 py-5">
                <button onClick={() => { openPanel(null); navigate({ name: 'product', slug: i.slug }) }} className="w-28 shrink-0 overflow-hidden rounded-2xl">
                  {p && <ProductImage product={p} variantIndex={vi} className="aspect-square" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-mist">{i.brand}</p>
                  <p className="font-semibold">{i.name}</p>
                  <p className="mt-0.5 text-xs text-graphite">{i.variantName} · {i.size} · {i.lensOption}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center rounded-full ring-1 ring-ink/15">
                      <button onClick={() => updateQty(i.key, i.qty - 1)} className="grid h-9 w-9 place-items-center" aria-label="Diminuir"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-6 text-center text-sm font-semibold tabular-nums">{i.qty}</span>
                      <button onClick={() => updateQty(i.key, i.qty + 1)} className="grid h-9 w-9 place-items-center" aria-label="Aumentar"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                    <span className="font-bold tabular-nums">{brl(i.price * i.qty)}</span>
                  </div>
                </div>
                <button onClick={() => removeFromCart(i.key)} className="self-start p-2 text-mist hover:text-ink" aria-label="Remover"><Trash2 className="h-4 w-4" /></button>
              </li>
            )
          })}
        </ul>
      )}
    </Drawer>
  )
}

function FavoritesPanel() {
  const { panel, openPanel, favorites, products, toggleFavorite } = useShop()
  const { navigate } = useRouter()
  const list = products.filter((p) => favorites.includes(p.id))
  return (
    <Drawer open={panel === 'favorites'} onClose={() => openPanel(null)} title={`Favoritos (${list.length})`}>
      {list.length === 0 ? (
        <Empty icon={Heart} title="Nenhum favorito ainda" text="Toque no coração de um modelo para guardar aqui e comparar depois." />
      ) : (
        <ul className="grid grid-cols-2 gap-4">
          {list.map((p) => (
            <li key={p.id} className="relative">
              <button onClick={() => { openPanel(null); navigate({ name: 'product', slug: p.slug }) }} className="block w-full text-left">
                <ProductImage product={p} className="aspect-square rounded-2xl" />
                <p className="mt-2 text-sm font-semibold">{p.name}</p>
                <p className="text-sm text-graphite">{brl(p.price)}</p>
              </button>
              <button onClick={() => toggleFavorite(p.id)} className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-white/80" aria-label="Remover dos favoritos"><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  )
}

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function SearchPanel() {
  const { panel, openPanel, products } = useShop()
  const { navigate } = useRouter()
  const go = useGo()
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const open = panel === 'search'

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 350)
    else setQ('')
  }, [open])

  const results = useMemo(() => {
    const t = norm(q.trim())
    if (!t) return []
    return products.filter((p) => norm([p.name, p.brand, p.shape, p.material, p.colorFamily, p.category === 'grau' ? 'grau' : p.category === 'sol' ? 'sol solar' : p.category === 'relogios' ? 'relogio relogios pulso' : 'lentes contato', ...p.tags].join(' ')).includes(t))
  }, [q, products])

  const suggestions = ['Redondo', 'Titânio', 'Aviador', 'Gatinho', 'Polarizado', 'Relógio']

  return (
    <Drawer open={open} onClose={() => openPanel(null)} title="Buscar" side="top">
      <div className="mx-auto max-w-site">
        <label className="flex items-center gap-4 border-b-2 border-ink pb-3">
          <Search className="h-6 w-6 shrink-0" />
          <input
            id="search-q"
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Modelo, formato, material…"
            className="w-full bg-transparent text-[clamp(22px,3vw,36px)] font-semibold tracking-tight outline-none placeholder:text-ink/25"
          />
        </label>
        {!q && (
          <div className="mt-6 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button key={s} onClick={() => setQ(s)} className="rounded-full px-4 py-2 text-sm font-medium ring-1 ring-ink/15 hover:ring-ink/40">{s}</button>
            ))}
          </div>
        )}
        {q && (
          <div className="mt-6">
            <p className="text-sm text-graphite" aria-live="polite">{results.length} {results.length === 1 ? 'resultado' : 'resultados'}</p>
            <ul className="mt-4 grid grid-cols-2 gap-4 pb-4 sm:grid-cols-3 lg:grid-cols-5">
              {results.map((p) => (
                <li key={p.id}>
                  <button onClick={() => { openPanel(null); navigate({ name: 'product', slug: p.slug }) }} className="w-full text-left">
                    <ProductImage product={p} className="aspect-square rounded-2xl" />
                    <p className="mt-2 text-sm font-semibold">{p.name}</p>
                    <p className="text-xs text-graphite">{brl(p.price)}</p>
                  </button>
                </li>
              ))}
            </ul>
            {results.length === 0 && (
              <p className="mt-2 text-graphite">
                Nada encontrado.{' '}
                <button onClick={() => go('colecao', null)} className="font-semibold text-lens underline">Ver toda a coleção</button>
              </p>
            )}
          </div>
        )}
      </div>
    </Drawer>
  )
}

function AccountPanel() {
  const { panel, openPanel } = useShop()
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [user, setUser] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getUser().then(({ data }) => setUser(data.user?.email ?? null))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user?.email ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setState('sending')
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } })
    setState(error ? 'error' : 'sent')
  }

  return (
    <Drawer open={panel === 'account'} onClose={() => openPanel(null)} title="Minha conta">
      {user ? (
        <div>
          <p className="text-graphite">Conectado como</p>
          <p className="text-lg font-semibold">{user}</p>
          <p className="mt-6 text-sm text-graphite">Seus agendamentos, favoritos e pedidos ficam vinculados a esta conta.</p>
          <Button variant="outline" icon={false} className="mt-6" onClick={() => supabase?.auth.signOut()}>Sair</Button>
        </div>
      ) : supabase ? (
        <form onSubmit={send} className="space-y-4">
          <p className="text-graphite">Entre com seu e-mail. Enviamos um link de acesso, sem senha.</p>
          <input id="acc-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" className="input" autoComplete="email" />
          <Button type="submit" variant="dark" className="w-full" disabled={state === 'sending'}>{state === 'sending' ? 'Enviando…' : 'Receber link de acesso'}</Button>
          {state === 'sent' && <p className="text-sm text-emerald-700">Link enviado. Confira sua caixa de entrada.</p>}
          {state === 'error' && <p className="text-sm text-red-600">Não foi possível enviar agora. Tente novamente.</p>}
        </form>
      ) : (
        <div className="space-y-4 text-graphite">
          <p>A área do cliente reúne seus agendamentos, favoritos e pedidos em qualquer dispositivo.</p>
          <p className="rounded-2xl bg-white p-4 text-sm ring-1 ring-ink/10">
            Neste momento, favoritos e sacola ficam salvos neste navegador. O acesso por e-mail é ativado quando a loja conectar o banco de dados (Supabase).
          </p>
          <p className="text-sm">Dúvidas sobre um pedido? Fale com a {site.name} pelo {contactChannelLabel}.</p>
        </div>
      )}
    </Drawer>
  )
}

function QuickView() {
  const { quickView, setQuickView } = useShop()
  const { navigate } = useRouter()
  useEffect(() => {
    if (!quickView) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setQuickView(null)
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [quickView, setQuickView])

  return (
    <AnimatePresence>
      {quickView && (
        <div className="fixed inset-0 z-[85] grid place-items-end sm:place-items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`Visualização rápida: ${quickView.name}`}>
          <motion.div className="absolute inset-0 bg-ink/50 backdrop-blur-[6px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setQuickView(null)} />
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ duration: 0.55, ease }}
            className="relative grid max-h-[92vh] w-full max-w-[1040px] overflow-y-auto rounded-t-[28px] bg-ice text-ink sm:rounded-[28px] md:grid-cols-2"
          >
            <button onClick={() => setQuickView(null)} className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/80 backdrop-blur" aria-label="Fechar"><X className="h-5 w-5" /></button>
            <ProductBuyBox
              product={quickView}
              compact
              onAdded={() => setQuickView(null)}
              onDetails={() => {
                setQuickView(null)
                navigate({ name: 'product', slug: quickView.slug })
              }}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

function Toast() {
  const { toast, openPanel } = useShop()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[95] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.button
            onClick={() => toast.includes('sacola') && openPanel('cart')}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            className={cn('pointer-events-auto flex items-center gap-3 rounded-full bg-ink px-5 py-3.5 text-sm font-medium text-ice shadow-2xl ring-1 ring-white/10')}
          >
            <span className="h-2 w-2 rounded-full bg-lens" />
            {toast}
            {toast.includes('sacola') && <span className="text-lens-light underline underline-offset-4">Ver sacola</span>}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

function Empty({ icon: Icon, title, text }: { icon: typeof Heart; title: string; text: string }) {
  const go = useGo()
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-white ring-1 ring-ink/10"><Icon className="h-6 w-6" /></span>
      <p className="mt-5 text-lg font-semibold">{title}</p>
      <p className="mt-2 max-w-[300px] text-graphite">{text}</p>
      <Button variant="dark" className="mt-6" onClick={() => go('colecao', null)}>Ver coleção</Button>
    </div>
  )
}
