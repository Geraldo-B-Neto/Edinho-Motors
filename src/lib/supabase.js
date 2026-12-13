/*
 * Propostas de negociação → tabela `propostas` no Supabase.
 * O SDK só é baixado no primeiro envio. Sem configuração, o envio é simulado.
 */
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && key)

let clientPromise = null
function getClient() {
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, key, { auth: { persistSession: false } }),
  )
  clientPromise.catch(() => (clientPromise = null))
  return clientPromise
}

const clip = (text, max) => (text ? String(text).trim().slice(0, max) : null)
const int = (n) => (Number.isFinite(n) ? Math.round(n) : null)

/** Monta a linha da tabela a partir do estado da negociação. */
export function buildProposalRow({ nome, telefone, vehicle, trade, payment, deal, origem }) {
  return {
    nome: clip(nome, 120),
    telefone: clip(telefone, 30),
    veiculo_slug: clip(vehicle?.slug, 120),
    veiculo_titulo: clip(vehicle?.title, 160),
    veiculo_preco: int(vehicle?.price),
    troca: trade
      ? {
          tipo: trade.type,
          marca: clip(trade.brand, 60),
          modelo: clip(trade.model, 120),
          ano: clip(trade.year, 20),
          km: int(trade.km),
          cor: clip(trade.color, 30),
          condicoes: trade.conditions ?? [],
          financiado: Boolean(trade.financed),
          saldo_devedor: trade.financed ? int(trade.debt) : null,
          valor_esperado: int(trade.expected),
          fipe: trade.fipe ? { codigo: trade.fipe.code, valor: int(trade.fipe.value), referencia: trade.fipe.month } : null,
        }
      : null,
    forma_pagamento: payment?.method ?? null,
    entrada: int(payment?.down),
    parcelas_desejadas: payment?.method === 'financiamento' ? int(payment?.term) : null,
    volta_min: deal ? int(deal.low) : null,
    volta_max: deal ? int(deal.high) : null,
    origem: clip(origem || 'site', 120),
  }
}

export async function submitProposal(row) {
  if (!isSupabaseConfigured) {
    console.warn('[propostas] Supabase não configurado — envio simulado:', row)
    await new Promise((r) => setTimeout(r, 600))
    return { simulated: true }
  }
  const supabase = await getClient()
  const { error } = await supabase.from('propostas').insert(row)
  if (error) throw error
  return { simulated: false }
}
