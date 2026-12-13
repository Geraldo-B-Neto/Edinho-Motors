# Edinho Motors — site de compra, venda e troca (catira)

React 19 + Vite. Estoque com filtros, página do veículo com simulador de troca e financiamento,
**Minha negociação** (calcula a volta: "você paga" ou "você recebe"), vitrine **Vendidos!**,
páginas de serviço e envio da proposta para o Supabase + resumo no WhatsApp.

> ⚠️ **Conteúdo de demonstração.** Estoque, histórias de "Vendidos!", depoimentos, números,
> WhatsApp e endereço são **fictícios**. Troque antes de publicar para o cliente.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

## Personalizar em minutos

| O quê | Onde |
| --- | --- |
| Nome, slogan, WhatsApp, telefone, e-mail, endereço, horário, redes | `src/config/site.js` → `siteConfig` |
| Faixa da troca sobre a FIPE (75%–85%) e o aviso "sujeito à avaliação presencial" | `src/config/site.js` → `trade` |
| Taxa, prazos e entrada mínima do financiamento | `src/config/site.js` → `financing` |
| Cores (azul, laranja, verde do "você recebe"…) | `src/styles/tokens.css` |
| Fontes | `--font-display` / `--font-body` em `tokens.css` **e** o link do Google Fonts em `index.html` |
| Logo | `src/components/Logo.jsx` (SVG tipográfico) e `public/favicon.svg` |
| Estoque, histórias e serviços de exemplo | `src/lib/vehiclesContent.js`, `soldContent.js`, `servicesContent.js` |
| Textos da home (hero, números, passos, CTA) | `src/lib/fallbackContent.js` |

Tudo o que for preenchido no Sanity tem prioridade sobre esses arquivos.

### Preço "sob consulta"

Cada veículo tem o campo `sobConsulta: boolean`. Ligado, o site mostra **Consulte** no lugar do preço
e o simulador pede para falar com um vendedor.

## Regras da negociação

- **Valor do usado** = valor que o cliente espera **ou** faixa FIPE × `fipeMinPct`…`fipeMaxPct`,
  menos o saldo devedor (se financiado).
- **Volta** = preço do veículo − valor do usado − entrada. Negativa → **você recebe**.
- Faixa → a volta também aparece como faixa ("de R$ X a R$ Y").
- Financiamento: tabela Price com a taxa de `financing.monthlyRate`.

Código: `src/lib/negotiation.js`.

## Tabela FIPE

Consulta pela API pública `parallelum.com.br/fipe/api/v1` (sem chave, limite de ~500 consultas/dia por IP).
Se ela estiver fora do ar, o cliente digita o valor manualmente.

## Sanity (CMS)

1. Crie o Studio: `npm create sanity@latest -- --template clean --output-path studio`
2. Copie `sanity/schemaTypes/*` para `studio/schemaTypes/` (substituindo o `index`).
3. No Studio, em **API → CORS origins**, adicione `http://localhost:5173` e o domínio do site.
4. No `.env` do site: `VITE_SANITY_PROJECT_ID` e `VITE_SANITY_DATASET`.

Ao cadastrar o primeiro veículo, o estoque de exemplo some (o mesmo vale para "Vendidos!" e serviços).

## Supabase (propostas)

1. No SQL Editor, rode `supabase/schema.sql` (tabela `propostas`, RLS só de inserção).
2. No `.env`: `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` (**nunca** a chave secreta/service_role).
3. Acompanhe as propostas no Table Editor, mudando o `status`:
   `novo → avaliando → proposta_enviada → negociando → fechado | perdido`.

Sem configuração, o envio é simulado (aparece no console) e o cliente segue para o WhatsApp normalmente.

## Deploy

Vercel ou Netlify: build `npm run build`, pasta `dist`. As rotas SPA já estão em `vercel.json` e `public/_redirects`.
Cadastre as variáveis do `.env` no painel da hospedagem.
