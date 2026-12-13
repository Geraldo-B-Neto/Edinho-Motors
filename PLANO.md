# Edinho Motors — plano do site (compra, venda e troca/catira)

Base: a mesma arquitetura do projeto *Universal materiais de construcao* (React + Vite, CSS puro com tokens,
roteador próprio, Sanity com fallback local, Supabase com RLS só de INSERT, animações SplitText/Reveal/parallax).
Este arquivo é a proposta para aprovar **antes** de escrever o código.

O que se sabe do cliente (Instagram público): Edinho Motors, perfil verificado, ~24 mil seguidores,
frase "Não vendo sonhos, mas ajudo a realizá-los", destaques "Vendidos!" e "Destaques", estoque variado
(carros, sedã, minivan, jipe, caminhões). Cidade, telefone e cores não aparecem sem login: **confirmar com o cliente**.

---

## 1. Mapeamento das seções e funcionalidades

| Projeto anterior | Novo projeto | O que muda |
|---|---|---|
| Hero | Hero com busca rápida | Título + frase do cliente; busca por marca/modelo e faixa de preço; dois CTAs: **Ver estoque** e **Avaliar meu carro na troca** |
| Carrossel de categorias (1/10) | Categorias de veículo | Hatch, Sedã, SUV/Jipe, Picape, Minivan, Utilitários/Caminhões; cada slide leva ao estoque filtrado |
| Vitrine do catálogo | Estoque em destaque | Cards com foto, ano/km, câmbio, preço e selos **Aceita troca**, **Único dono**, **Reservado** |
| Mosaico de serviços → página de serviço | Serviços → página dedicada | Troca/catira, Compramos seu carro, Financiamento, Consignação, Documentação/transferência. Cada página mantém hero, modalidades, como funciona, FAQ e CTA |
| "Custo baixo, ganho alto" | Números de confiança | Anos de mercado, carros entregues, tempo médio de avaliação, seguidores |
| Chamada do estudo de caso | **Vendidos!** (como o destaque do Instagram) | Prova social: "entrou um Gol 2014, saiu um HR-V 2019"; o carro vendido sai do estoque e vai para esta galeria |
| Página de estudo de caso | História de troca | Carro que entrou × carro que saiu, prazo, volta, depoimento e vídeo (Reels/TikTok) |
| Depoimentos | Depoimentos | Igual, com a opção de usar vídeos curtos |
| Como funciona (3 passos) | Como funciona a troca | 1. Mande os dados do seu carro · 2. Receba a avaliação e a proposta · 3. Feche e saia de carro novo |
| CTA principal | CTA de troca | Faixa "TRAGA SEU CARRO NA TROCA", com WhatsApp como ação secundária fixa |
| `/catalogo` | `/estoque` | Filtros: marca, carroceria, ano, preço, km, câmbio, combustível, "aceita troca"; ordenação por preço, ano, km e mais recentes; tudo na URL |
| `/catalogo/:slug` | `/estoque/:slug` (ficha do veículo) | Galeria + vídeo, preço, ficha técnica, opcionais, selos, **simulador de troca**, simulador de financiamento, "Tenho interesse" (WhatsApp com a mensagem pronta), similares na mesma faixa de preço |
| Carrinho (2 etapas) | **Minha negociação** (2 etapas) | Etapa 1: o carro desejado, mais o **meu carro na troca** (dados e estado), forma de pagamento, volta estimada, similares e "vistos por último". Etapa 2: só nome e telefone/WhatsApp, com o resumo da negociação ao lado |
| Supabase `orcamentos` | Supabase `propostas` | Cada lead traz o veículo de interesse, a troca e a forma de pagamento |

## 2. Entidades, campos e regras de negócio

### Veículo (Sanity: `vehicle`)

- **Identificação:** marca, modelo, versão, ano de fabricação/modelo, carroceria (categoria), cor, portas.
- **Mecânica:** km, câmbio, combustível, motor.
- **Preço:** preço e preço promocional (opcional).
- **Status:** `disponivel | reservado | vendido`. Vendido some do estoque e aparece em **Vendidos!**.
- **Selos de confiança:** `aceitaTroca`, `aceitaFinanciamento`, `unicoDono`, `ipvaPago`, `laudoCautelarAprovado`, `revisoesEmConcessionaria`, `manualEChaveReserva`.
- **Mídia e conteúdo:** opcionais (lista), fotos (galeria com hotspot), vídeo (link de Reels/TikTok/YouTube), destaque, observações e data de entrada.
- **Privacidade:** só o **final da placa** é mostrado. Placa completa, Renavam e chassi nunca vão para o site.

### Proposta / lead (Supabase: `propostas`)

- **Contato:** nome, telefone.
- **Interesse:** `veiculo_slug`, `veiculo_titulo`, `veiculo_preco`, guardados como cópia no momento do envio.
- **Troca (`troca`, jsonb ou null):** marca, modelo, versão, ano, km, cor, estado e situação financeira.
  - **Estado (checklist):** batidas/pintura, pneus, manual/chave reserva, laudo.
  - **Situação financeira:** quitado ou financiado; se financiado, o saldo devedor.
  - **Expectativa de valor do cliente:** opcional.
- **Pagamento:** `forma_pagamento` (`a_vista | financiamento | troca_com_volta | troca_sem_volta`), `entrada` e `parcelas_desejadas`.
- **Valores e origem:** `volta_estimada`, guardada só como referência, e `origem`.
- **Status:** `novo | avaliando | proposta_enviada | negociando | fechado | perdido`, o funil do vendedor.
- **Segurança:** a mesma do projeto anterior: o público só faz INSERT, com colunas liberadas uma a uma.

### Regras de catira

1. **Volta = preço do carro desejado − valor da troca − entrada.** Se der negativo, a volta é **para o cliente** (trocou por um carro mais barato). O site mostra o sentido com clareza: "você paga" ou "você recebe".
2. **O valor da troca nunca é garantido pelo site.** O cliente informa a expectativa. Se o vendedor ativar no CMS, o site mostra uma **faixa de referência** (ex.: 80%–90% da FIPE), com o aviso "avaliação final presencial".
3. **Carro financiado na troca:** o saldo devedor é descontado do valor da troca (a quitação fica por conta da loja ou do cliente, conforme o que for combinado).
4. **Financiamento:** simulador com taxa e prazos configuráveis no CMS. Sempre aparece como "simulação, sujeita a aprovação de crédito".
5. **Reservado:** o carro continua no estoque com o selo e o CTA "Entrar na fila de interesse".
6. **WhatsApp é o canal principal.** Todo CTA pode abrir a conversa com a mensagem pronta ("Tenho interesse no HR-V 2019, quero dar meu Gol 2014 na troca").
7. **Similares:** mesma carroceria e preço até ±20%. Substitui o "comprados juntos" da loja de materiais.

### Configurações (Sanity: `siteSettings`)
WhatsApp, endereço e horário, redes sociais, faixa de referência da FIPE (liga/desliga e percentuais),
taxa/prazos do simulador e os textos dos avisos legais.

## 3. Identidade visual inicial (tudo em tokens)

Tema claro, que transmite confiança e deixa as fotos dos carros em evidência. As seções de impacto (hero, CTA, Vendidos!)
ficam escuras para contraste.

| Token | Cor | Uso |
|---|---|---|
| `--ink` | `#0E1525` (grafite azulado) | Texto e seções escuras |
| `--bg` | `#F5F6F8` | Fundo |
| `--surface` | `#FFFFFF` | Cards |
| `--line` | `#DDE1E7` | Bordas |
| `--muted` | `#5B6474` | Texto secundário |
| `--primary` | `#1747E6` (azul confiança) | Links, filtros ativos, selos |
| `--accent` | `#FF6B1A` (laranja sinal) | CTA de troca/negociação, preço promocional |
| `--positive` | `#14A05A` | "Você recebe de volta", selos de laudo aprovado |
| `--warning` | `#E8A100` | Reservado |

Tipografia: **Manrope** (títulos, preços e números, com algarismos tabulares) e **Inter** (texto).
Preço em destaque e ficha técnica em grade, com leitura rápida no celular.

Quando o cliente tiver logo e cores, basta trocar os tokens.

---

## Pontos para confirmar

- Cidade/estado, WhatsApp, endereço, logo e se há cores próprias.
- Mostrar preço no site ou "consulte"? (A recomendação é mostrar.)
- Usar a referência da FIPE na troca? Se sim, com quais percentuais?
- Inclui motos e caminhões no estoque, ou só carros e utilitários?
- O "Vendidos!" pode usar fotos reais de clientes (com autorização)?
