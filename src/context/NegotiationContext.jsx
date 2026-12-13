import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import Toast from '../components/Toast.jsx'
import { useRouter } from '../lib/router.jsx'

/*
 * "Minha negociação": o carro desejado, o carro do cliente na troca e a forma
 * de pagamento. Fica salvo no navegador até o envio da proposta.
 */
const NegotiationContext = createContext(null)
const STORAGE_KEY = 'edinho:negociacao'

export const EMPTY_TRADE = {
  type: 'carros', // tipo FIPE: carros | motos | caminhoes
  brand: '',
  model: '',
  year: '',
  km: null,
  color: '',
  conditions: [],
  financed: false,
  debt: null,
  expected: null,
  fipe: null, // { value, code, month, label }
  fipeIds: null, // { brand, model, year } códigos da API
}

const EMPTY = {
  vehicleSlug: null,
  hasTrade: true,
  trade: EMPTY_TRADE,
  payment: { method: 'a_vista', down: null, term: null },
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!saved || typeof saved !== 'object') return EMPTY
    return {
      ...EMPTY,
      ...saved,
      trade: { ...EMPTY_TRADE, ...saved.trade },
      payment: { ...EMPTY.payment, ...saved.payment },
    }
  } catch {
    return EMPTY
  }
}

export function NegotiationProvider({ children }) {
  const [state, setState] = useState(load)
  const [toast, setToast] = useState(null)
  const timer = useRef(0)
  const { navigate } = useRouter()

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage indisponível: a negociação só não sobrevive ao recarregar
    }
  }, [state])

  const notify = useCallback((message) => {
    clearTimeout(timer.current)
    setToast({ message })
    timer.current = setTimeout(() => setToast(null), 4500)
  }, [])

  const chooseVehicle = useCallback(
    (slug, title, { go = false } = {}) => {
      setState((s) => ({ ...s, vehicleSlug: slug }))
      if (go) navigate('/negociacao')
      else if (title) notify(`${title} entrou na sua negociação.`)
    },
    [navigate, notify],
  )

  const clearVehicle = useCallback(() => setState((s) => ({ ...s, vehicleSlug: null })), [])
  const setHasTrade = useCallback((hasTrade) => setState((s) => ({ ...s, hasTrade })), [])
  const updateTrade = useCallback((patch) => setState((s) => ({ ...s, trade: { ...s.trade, ...patch } })), [])
  const resetTrade = useCallback(() => setState((s) => ({ ...s, trade: EMPTY_TRADE })), [])
  const updatePayment = useCallback((patch) => setState((s) => ({ ...s, payment: { ...s.payment, ...patch } })), [])
  const reset = useCallback(() => setState(EMPTY), [])

  // Há algo em andamento? (indicador no header)
  const active = Boolean(state.vehicleSlug || (state.hasTrade && (state.trade.model || state.trade.fipe)))

  const value = useMemo(
    () => ({ ...state, active, chooseVehicle, clearVehicle, setHasTrade, updateTrade, resetTrade, updatePayment, reset }),
    [state, active, chooseVehicle, clearVehicle, setHasTrade, updateTrade, resetTrade, updatePayment, reset],
  )

  return (
    <NegotiationContext.Provider value={value}>
      {children}
      <Toast
        toast={toast}
        actionLabel="Ver negociação"
        onAction={() => {
          setToast(null)
          navigate('/negociacao')
        }}
        onClose={() => setToast(null)}
      />
    </NegotiationContext.Provider>
  )
}

export function useNegotiation() {
  return useContext(NegotiationContext)
}
