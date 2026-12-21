# Óptica Martins: site

Experiência digital premium da Óptica Martins: vitrine, assistente de estilo, serviços e agendamento.

**Stack:** React 18, TypeScript, Vite, Tailwind CSS 3, Framer Motion 12, Supabase (opcional), lucide-react.

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/ (site estático, hospedável em Vercel, Netlify, Cloudflare Pages…)
```

## Onde editar

| O quê | Arquivo |
| --- | --- |
| Nome, Instagram, WhatsApp, telefone, endereço, horários, marcas autorizadas | `src/config/site.ts` |
| Serviços, expediente, intervalo de horários, feriados | `src/config/schedule.ts` |
| Catálogo (enquanto não houver Supabase) | `src/data/products.ts` |
| Fotos do site | `src/assets/img/` |

- **WhatsApp:** preencha `site.whatsapp` (só dígitos, com 55 e DDD). Enquanto estiver vazio, todos os botões de contato levam ao Direct do Instagram.
- **Marcas:** só cadastre marcas com autorização de uso de logotipo. Sem marcas, a faixa mostra os pilares da curadoria.
- **Fotos de produto:** cada produto aceita `images: ['frente.jpg', 'perspectiva.jpg', 'detalhe.jpg']`. Sem fotos, o site usa um render vetorial de estúdio da armação.

## Supabase (banco, agenda e login)

1. Crie um projeto no Supabase e rode `supabase/schema.sql` no SQL Editor.
2. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. Cadastre a equipe na tabela `staff` (com o `user_id` do Auth) para gerenciar catálogo, agendamentos e pedidos.

Sem essas variáveis o site funciona sozinho: agendamentos, sacola e favoritos ficam no navegador do visitante (bom para demonstração, não para operação).

O banco impede conflito de horário com uma restrição de exclusão (`bookings_no_overlap`), então dois clientes nunca reservam o mesmo intervalo, mesmo ao mesmo tempo.

## Preparado para evoluir

- **Painel administrativo:** tabelas `products`, `customers`, `bookings`, `orders` com RLS e papel de equipe (`staff`).
- **Pagamentos:** implemente `PaymentProvider` em `src/services/orders.ts` (Mercado Pago, Stripe, Pagar.me…).
- **Rotas:** roteamento por hash (`#produto-lumen-quadrado`) para funcionar em qualquer hospedagem estática; todos os componentes navegam por `navigate()`, então dá para trocar por react-router sem mexer nas telas.

## Conteúdo a confirmar com a loja

- Produtos, preços e nomes de linha são de demonstração.
- Fotos atuais vêm da referência visual enviada; troque por fotografia própria.
- Textos de privacidade e termos são uma base para revisão jurídica.
