import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

/**
 * Roteador por hash simples (#colecao, #produto-lumen-quadrado).
 * Mantém o site funcionando em qualquer hospedagem estática, sem configuração
 * de servidor. Pode ser trocado por react-router sem mudar os componentes,
 * já que todos navegam por `navigate()`.
 */
export type Route =
  | { name: 'home'; section?: string }
  | { name: 'product'; slug: string }
  | { name: 'privacy' }
  | { name: 'terms' }
  | { name: 'watches' }

const HOME_SECTIONS = ['inicio', 'categorias', 'essencia', 'colecao', 'tempo', 'estilo', 'servicos', 'agendar', 'marcas', 'contato']

function parse(hash: string): Route {
  const h = decodeURIComponent(hash.replace(/^#/, ''))
  if (h.startsWith('produto-')) return { name: 'product', slug: h.slice(8) }
  if (h === 'privacidade') return { name: 'privacy' }
  if (h === 'termos') return { name: 'terms' }
  if (h === 'relogios') return { name: 'watches' }
  return { name: 'home', section: HOME_SECTIONS.includes(h) ? h : undefined }
}

export function routeHash(r: Route) {
  if (r.name === 'product') return `#produto-${r.slug}`
  if (r.name === 'privacy') return '#privacidade'
  if (r.name === 'terms') return '#termos'
  if (r.name === 'watches') return '#relogios'
  return r.section ? `#${r.section}` : '#inicio'
}

const Ctx = createContext<{ route: Route; navigate: (r: Route) => void }>({ route: { name: 'home' }, navigate: () => {} })

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => parse(location.hash))

  useEffect(() => {
    const on = () => setRoute(parse(location.hash))
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  const navigate = useCallback((r: Route) => {
    const next = routeHash(r)
    if (location.hash === next) {
      setRoute({ ...r })
    } else {
      location.hash = next
    }
  }, [])

  return <Ctx.Provider value={{ route, navigate }}>{children}</Ctx.Provider>
}

export const useRouter = () => useContext(Ctx)

export function scrollToSection(id: string, smooth = true) {
  const el = document.getElementById(id)
  if (!el) return false
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const y = el.getBoundingClientRect().top + scrollY - (id === 'inicio' ? 0 : 72)
  scrollTo({ top: y, behavior: smooth && !reduce ? 'smooth' : 'auto' })
  return true
}
