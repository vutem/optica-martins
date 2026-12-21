export type Category = 'grau' | 'sol' | 'lentes' | 'relogios'
export type Gender = 'masculino' | 'feminino' | 'unissex'
export type Shape =
  | 'redondo'
  | 'quadrado'
  | 'retangular'
  | 'gatinho'
  | 'aviador'
  | 'hexagonal'
  | 'oval'
  | 'clubmaster'
export type Material = 'acetato' | 'metal' | 'titânio' | 'misto'
export type Availability = 'em-estoque' | 'ultimas-unidades' | 'sob-encomenda'

export interface Variant {
  id: string
  name: string
  /** Cor principal da armação (relógios: caixa) */
  frame: string
  /** Cor secundária: metal, ponte, haste (relógios: pulseira) */
  accent: string
  /** Tonalidade da lente, com alfa (relógios: mostrador) */
  lens: string
}

export interface Product {
  id: string
  slug: string
  name: string
  brand: string
  category: Category
  gender: Gender
  shape: Shape
  material: Material
  colorFamily: string
  price: number
  compareAt?: number
  availability: Availability
  description: string
  details: { label: string; value: string }[]
  sizes: string[]
  variants: Variant[]
  /** Fotos reais (opcional). Sem fotos, o site usa o render vetorial de estúdio. */
  images?: string[]
  tags: string[]
  /** Relógios: tipo de pulseira (filtro da aba Relógios) */
  strap?: 'aço' | 'couro' | 'silicone' | 'malha'
  /** Pontuação para o assistente de estilo */
  style: { vibe: ('classico' | 'minimal' | 'ousado' | 'criativo')[]; presence: 'discreto' | 'marcante' }
  isNew?: boolean
}
