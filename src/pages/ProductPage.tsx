import { ArrowLeft } from 'lucide-react'
import { ProductBuyBox } from '../components/product/ProductBuyBox'
import { ProductCard } from '../components/product/ProductCard'
import { Button } from '../components/ui/Button'
import { Reveal } from '../components/ui/Reveal'
import { useGo } from '../lib/useGo'
import { useRouter } from '../lib/router'
import { useShop } from '../store/shop'

const CAT_LABEL = { grau: 'Óculos de grau', sol: 'Óculos de sol', lentes: 'Lentes de contato', relogios: 'Relógios' } as const

export function ProductPage({ slug }: { slug: string }) {
  const { products } = useShop()
  const go = useGo()
  const { navigate } = useRouter()
  const p = products.find((x) => x.slug === slug)

  if (!p)
    return (
      <section className="grid min-h-[80vh] place-items-center bg-ice px-6 pt-28 text-center text-ink">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Modelo não encontrado</h1>
          <p className="mt-3 text-graphite">Ele pode ter saído da vitrine. Veja os modelos disponíveis.</p>
          <Button variant="dark" className="mt-8" onClick={() => go('colecao', null)}>Ver coleção</Button>
        </div>
      </section>
    )

  const related = products.filter((x) => x.id !== p.id && (x.category === p.category || x.shape === p.shape)).slice(0, 4)

  return (
    <div className="bg-ice text-ink">
      <section className="mx-auto max-w-site px-5 pb-24 pt-28 sm:px-10 sm:pt-32">
        <nav aria-label="Trilha" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-graphite">
          <button onClick={() => go('colecao')} className="flex items-center gap-2 font-semibold text-ink hover:text-lens">
            <ArrowLeft className="h-4 w-4" /> Coleção
          </button>
          <span>/</span>
          <button onClick={() => (p.category === 'relogios' ? navigate({ name: 'watches' }) : go('colecao', p.category))} className="hover:text-ink">{CAT_LABEL[p.category]}</button>
          <span>/</span>
          <span className="text-ink">{p.name}</span>
        </nav>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
          <ProductBuyBox key={p.id} product={p} />
        </div>
      </section>
      {related.length > 0 && (
        <section className="border-t border-ink/10 bg-[#EDECE7] py-20">
          <div className="mx-auto max-w-site px-5 sm:px-10">
            <Reveal>
              <h2 className="text-[clamp(28px,3.4vw,44px)] font-bold tracking-tightest">Você também pode gostar</h2>
            </Reveal>
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r, i) => <ProductCard key={r.id} product={r} index={i} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
