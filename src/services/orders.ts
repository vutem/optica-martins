import { site, whatsappLink } from '../config/site'
import { brl } from '../lib/format'
import type { CartItem } from '../store/shop'
import { supabase } from './supabase'

/**
 * Pedido. Hoje o fechamento é concluído com a equipe pelo WhatsApp (ou Instagram),
 * e o pedido fica registrado na tabela `orders` quando o Supabase está ativo.
 * Para pagamento online, implemente `PaymentProvider` (ex.: Mercado Pago, Stripe,
 * Pagar.me) e troque `checkoutLink` por `provider.createCheckout`.
 */
export interface PaymentProvider {
  createCheckout(items: CartItem[], customer: { name: string; email: string }): Promise<{ redirectUrl: string }>
}

export function orderMessage(items: CartItem[]) {
  const lines = items.map((i) => `• ${i.qty}× ${i.name} (${i.variantName}, tam. ${i.size}): ${brl(i.price * i.qty)}`)
  const total = items.reduce((s, i) => s + i.price * i.qty, 0)
  return `Olá, ${site.name}! Gostaria de finalizar este pedido:\n${lines.join('\n')}\nTotal: ${brl(total)}`
}

export const checkoutLink = (items: CartItem[]) => whatsappLink(orderMessage(items))

/** Registra o pedido (quando há backend) sem bloquear a abertura da conversa. */
export function recordOrder(items: CartItem[]) {
  if (!supabase) return
  void supabase.from('orders').insert({ items, total: items.reduce((s, i) => s + i.price * i.qty, 0), channel: 'chat' })
}
