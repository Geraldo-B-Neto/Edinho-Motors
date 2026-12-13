import { useEffect, useState } from 'react'
import SoldCard from '../components/sold/SoldCard.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import CountUp from '../components/motion/CountUp.jsx'
import SplitText from '../components/motion/SplitText.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import { Link } from '../lib/router.jsx'
import './SoldPage.css'

const FILTERS = [
  { id: 'todos', label: 'Todas', test: () => true },
  { id: 'paga', label: 'Cliente pagou a volta', test: (s) => s.direction === 'paga' },
  { id: 'recebe', label: 'Cliente recebeu a volta', test: (s) => s.direction === 'recebe' },
]

/** Vitrine "Vendidos!": como o destaque do Instagram, mas com a conta de cada troca. */
export default function SoldPage({ content }) {
  const { sold, settings } = content
  const [filter, setFilter] = useState('todos')

  useEffect(() => {
    document.title = `Vendidos! | ${settings.siteName}`
  }, [settings.siteName])

  const list = sold.filter(FILTERS.find((f) => f.id === filter).test)
  const avgDays = sold.length ? sold.reduce((s, x) => s + (x.days ?? 0), 0) / sold.length : 0
  const avgEval = sold.length ? sold.reduce((s, x) => s + (x.evaluationMinutes ?? 0), 0) / sold.length : 0
  const received = sold.filter((s) => s.direction === 'recebe').length

  return (
    <>
      <section className="sold-hero section--dark" aria-labelledby="sold-title">
        <div className="container">
          <Reveal as="nav" className="crumbs" aria-label="Você está em" variant="fade">
            <ol>
              <li>
                <Link to="/">Início</Link>
              </li>
              <li aria-current="page">Vendidos!</li>
            </ol>
          </Reveal>
          <SplitText as="h1" id="sold-title" className="sold-hero__title display" text="Vendidos!" mode="chars" />
          <Reveal as="p" className="sold-hero__intro" delay={0.2}>
            Cada card é uma catira fechada: o que entrou, o que saiu e quanto foi de volta, para um lado ou para o outro.
          </Reveal>
          <dl className="sold-hero__metrics">
            <div>
              <dt>trocas nesta vitrine</dt>
              <dd>
                <CountUp as="span" className="display" text={String(sold.length)} />
              </dd>
            </div>
            <div>
              <dt>dias, em média, para fechar</dt>
              <dd>
                <CountUp as="span" className="display" text={avgDays.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} />
              </dd>
            </div>
            <div>
              <dt>minutos de avaliação, em média</dt>
              <dd>
                <CountUp as="span" className="display" text={String(Math.round(avgEval))} />
              </dd>
            </div>
            <div>
              <dt>clientes receberam a volta</dt>
              <dd>
                <CountUp as="span" className="display" text={String(received)} />
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section" aria-label="Trocas fechadas">
        <div className="container">
          <div className="sold-filters" role="group" aria-label="Filtrar trocas">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label} <span className="chip__count">{sold.filter(f.test).length}</span>
              </button>
            ))}
          </div>
          <div className="sold-grid" key={filter}>
            {list.map((s, i) => (
              <SoldCard key={s.slug} story={s} tone="light" delay={Math.min(i, 6) * 0.06} />
            ))}
          </div>
        </div>
      </section>

      <CtaBanner id="cta-vendidos" title="A próxima história pode ser a sua." settings={settings} />
    </>
  )
}
