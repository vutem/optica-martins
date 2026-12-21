import { products as localProducts } from '../data/products'
import type { Product } from '../data/types'
import { supabase } from './supabase'

/**
 * Fonte do catálogo. Com Supabase, lê a tabela `products` (ver supabase/schema.sql),
 * que é administrável pelo painel do Supabase ou por um futuro painel próprio.
 */
export async function fetchProducts(): Promise<Product[]> {
  if (!supabase) return localProducts
  const { data, error } = await supabase.from('products').select('data').eq('active', true).order('position')
  if (error || !data?.length) return localProducts
  return data.map((r: { data: Product }) => r.data)
}
