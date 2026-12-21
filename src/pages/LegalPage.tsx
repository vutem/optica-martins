import { ArrowLeft } from 'lucide-react'
import { site } from '../config/site'
import { useGo } from '../lib/useGo'

/** Textos-base. Revise com a assessoria jurídica da loja antes de publicar. */
const CONTENT = {
  privacy: {
    title: 'Política de privacidade',
    blocks: [
      ['Quais dados coletamos', 'Nome, telefone, e-mail e observações informados no agendamento ou no contato. Favoritos e sacola ficam salvos no seu navegador.'],
      ['Para que usamos', 'Para confirmar agendamentos, responder solicitações e acompanhar pedidos. Não vendemos nem compartilhamos seus dados para publicidade.'],
      ['Seus direitos (LGPD)', 'Você pode pedir acesso, correção ou exclusão dos seus dados a qualquer momento pelos nossos canais de contato.'],
      ['Armazenamento', 'Os dados ficam em provedores com criptografia em trânsito e acesso restrito à equipe da loja.'],
    ],
  },
  terms: {
    title: 'Termos de uso',
    blocks: [
      ['Informações do site', 'Imagens, preços e disponibilidade podem mudar sem aviso. O pedido é confirmado com a equipe no fechamento.'],
      ['Agendamentos', 'A solicitação de horário é confirmada pela loja. Em caso de imprevisto, avise com antecedência para remarcarmos.'],
      ['Serviços', 'Os serviços da loja orientam a escolha de óculos e lentes e não substituem consulta com médico oftalmologista.'],
      ['Lentes de contato', 'A venda e adaptação de lentes de contato dependem de prescrição.'],
    ],
  },
}

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const go = useGo()
  const c = CONTENT[kind]
  return (
    <section className="min-h-screen bg-ice px-5 pb-24 pt-32 text-ink sm:px-10">
      <div className="mx-auto max-w-[760px]">
        <button onClick={() => go('inicio')} className="mb-10 flex items-center gap-2 text-sm font-semibold hover:text-lens"><ArrowLeft className="h-4 w-4" /> Voltar ao início</button>
        <h1 className="text-[clamp(36px,5vw,60px)] font-bold tracking-tightest">{c.title}</h1>
        <p className="mt-4 text-graphite">{site.name}</p>
        <div className="mt-12 space-y-10">
          {c.blocks.map(([h, t]) => (
            <div key={h}>
              <h2 className="text-xl font-semibold">{h}</h2>
              <p className="mt-2 text-[16.5px] leading-relaxed text-graphite">{t}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
