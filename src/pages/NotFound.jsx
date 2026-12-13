import { Link } from '../lib/router.jsx'
import SplitText from '../components/motion/SplitText.jsx'

export default function NotFound() {
  return (
    <section className="not-found section">
      <div className="container">
        <SplitText as="p" className="not-found__code display" text="404" mode="chars" />
        <h1 className="display">Esta página saiu do estoque.</h1>
        <p className="not-found__text">O endereço pode ter mudado ou o veículo já foi vendido.</p>
        <Link to="/estoque" className="btn btn--accent">
          Ver o estoque
        </Link>
      </div>
    </section>
  )
}
