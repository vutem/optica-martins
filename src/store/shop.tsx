import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { products as seed } from '../data/products'
import type { Category, Product } from '../data/types'
import { load, save } from '../lib/storage'
import { fetchProducts } from '../services/catalog'

export interface CartItem {
  key: string
  productId: string
  slug: string
  name: string
  brand: string
  variantId: string
  variantName: string
  size: string
  lensOption: string
  price: number
  qty: number
}

export type Panel = null | 'cart' | 'favorites' | 'search' | 'account' | 'menu'

interface ShopState {
  products: Product[]
  cart: CartItem[]
  favorites: string[]
  panel: Panel
  quickView: Product | null
  categoryFilter: Category | null
  toast: string | null
  openPanel: (p: Panel) => void
  setQuickView: (p: Product | null) => void
  setCategoryFilter: (c: Category | null) => void
  addToCart: (item: Omit<CartItem, 'key' | 'qty'>, qty?: number) => void
  updateQty: (key: string, qty: number) => void
  removeFromCart: (key: string) => void
  clearCart: () => void
  toggleFavorite: (id: string) => void
  isFavorite: (id: string) => boolean
  notify: (msg: string) => void
}

const Ctx = createContext<ShopState | null>(null)

export function ShopProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(seed)
  const [cart, setCart] = useState<CartItem[]>(() => load('om.cart.v1', []))
  const [favorites, setFavorites] = useState<string[]>(() => load('om.favs.v1', []))
  const [panel, setPanel] = useState<Panel>(null)
  const [quickView, setQuickView] = useState<Product | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<Category | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts().then(setProducts).catch(() => {})
  }, [])
  useEffect(() => save('om.cart.v1', cart), [cart])
  useEffect(() => save('om.favs.v1', favorites), [favorites])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  // trava a rolagem do fundo com painéis abertos
  useEffect(() => {
    const lock = panel !== null || quickView !== null
    document.documentElement.style.overflow = lock ? 'hidden' : ''
  }, [panel, quickView])

  const addToCart = useCallback((item: Omit<CartItem, 'key' | 'qty'>, qty = 1) => {
    const key = `${item.productId}:${item.variantId}:${item.size}:${item.lensOption}`
    setCart((c) => {
      const found = c.find((i) => i.key === key)
      if (found) return c.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i))
      return [...c, { ...item, key, qty }]
    })
    setToast(`${item.name} adicionado à sacola`)
  }, [])

  const value = useMemo<ShopState>(
    () => ({
      products,
      cart,
      favorites,
      panel,
      quickView,
      categoryFilter,
      toast,
      openPanel: setPanel,
      setQuickView,
      setCategoryFilter,
      addToCart,
      updateQty: (key, qty) => setCart((c) => (qty <= 0 ? c.filter((i) => i.key !== key) : c.map((i) => (i.key === key ? { ...i, qty } : i)))),
      removeFromCart: (key) => setCart((c) => c.filter((i) => i.key !== key)),
      clearCart: () => setCart([]),
      toggleFavorite: (id) =>
        setFavorites((f) => {
          const on = f.includes(id)
          setToast(on ? 'Removido dos favoritos' : 'Salvo nos favoritos')
          return on ? f.filter((x) => x !== id) : [...f, id]
        }),
      isFavorite: (id) => favorites.includes(id),
      notify: setToast,
    }),
    [products, cart, favorites, panel, quickView, categoryFilter, toast, addToCart],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useShop() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useShop fora do ShopProvider')
  return c
}
