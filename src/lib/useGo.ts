import { useCallback } from 'react'
import type { Category } from '../data/types'
import { useShop } from '../store/shop'
import { useRouter } from './router'

/** Navega para uma seção da home (opcionalmente aplicando um filtro de categoria). */
export function useGo() {
  const { navigate } = useRouter()
  const { setCategoryFilter, openPanel } = useShop()
  return useCallback(
    (section: string, category?: Category | null) => {
      if (category !== undefined) setCategoryFilter(category)
      openPanel(null)
      if (section === 'relogios') navigate({ name: 'watches' })
      else navigate({ name: 'home', section })
    },
    [navigate, setCategoryFilter, openPanel],
  )
}
