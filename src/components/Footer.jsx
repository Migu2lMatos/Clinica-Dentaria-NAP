import { clinic, currentYear } from '../data/clinic'
import { ToothMark } from './Nav'
import './footer.css'

export default function Footer() {
  return (
    <footer className="foot invert">
      <div className="shell">
        <div className="foot__top">
          <span className="foot__mark" aria-hidden="true"><ToothMark size={26} /></span>
          <p className="foot__name display">
            Clínica Dentária<br />Dr. Nuno Alves Pereira
          </p>
        </div>

        <div className="foot__grid">
          <p className="foot__col">
            <span className="mono foot__k">Morada</span>
            {clinic.address.street}<br />
            {clinic.address.postal} {clinic.address.city}
          </p>
          <p className="foot__col">
            <span className="mono foot__k">Telefone</span>
            <a className="ulink" href={`tel:${clinic.phone.tel}`}>{clinic.phone.display}</a>
          </p>
          <p className="foot__col">
            <span className="mono foot__k">E-mail</span>
            <a className="ulink foot__mail" href={`mailto:${clinic.email.primary}`}>
              {clinic.email.primary}
            </a>
          </p>
          <p className="foot__col">
            <span className="mono foot__k">Redes</span>
            {clinic.social.map((s) => (
              <a key={s.label} className="ulink foot__soc" href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            ))}
          </p>
        </div>

        <div className="foot__bar">
          <p className="mono">© {currentYear} {clinic.name}</p>
          {/* Nada de números de cédula ou de inscrições profissionais aqui:
              não foi fornecido nenhum. Se a clínica der o n.º de cédula do
              director clínico, é este o sítio dele. */}
          <p className="mono foot__reg">
            {clinic.address.city} · Desde {clinic.founded}
          </p>
        </div>
      </div>
    </footer>
  )
}
