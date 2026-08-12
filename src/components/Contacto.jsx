import { useRef, useEffect } from 'react'
import { clinic } from '../data/clinic'
import { gsap, scoped, prefersReducedMotion } from '../lib/motion'
import SplitReveal from './SplitReveal'
import WhatsAppButton from './WhatsApp'
import './contacto.css'

/**
 * CONTACTO E MARCAÇÃO
 *
 * O fim da narrativa e o objectivo do negócio. Sem formulário: a clínica não
 * tem sistema de marcação online conhecido, e um formulário que envia para
 * um e-mail por confirmar seria pior do que não existir — pedidos perdidos.
 * O telefone é o canal real, por isso é o telefone que está à escala do
 * título.
 *
 * O horário é apresentado como grelha, não como parágrafo: é a informação
 * mais consultada de um site de clínica e tem de se ler de relance.
 */
export default function Contacto() {
  const root = useRef(null)

  useEffect(() => {
    return scoped(root.current, () => {
      gsap.from('[data-ct-row]', {
        opacity: 0,
        y: 24,
        duration: 0.85,
        stagger: 0.07,
        ease: 'reveal',
        scrollTrigger: { trigger: '[data-ct-grid]', start: 'top 84%', once: true },
      })
    })
  }, [])

  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${clinic.address.lat},${clinic.address.lng}`

  return (
    <section className="section ct invert" id="contacto" ref={root} aria-labelledby="ct-h">
      <div className="shell">
        <div className="sec-head">
          <span className="sec-head__code">18</span>
          <h2 className="sec-head__label" id="ct-h">Contacto e marcação</h2>
        </div>

        {/* O telefone é o elemento maior da secção — é a acção. */}
        <SplitReveal as="p" className="ct__kicker display js-reveal">
          Marcações por telefone.
        </SplitReveal>

        <a className="ct__phone" href={`tel:${clinic.phone.tel}`}>
          <span className="ct__phone-num">{clinic.phone.display}</span>
          <span className="ct__phone-arrow" aria-hidden="true">→</span>
        </a>
        <div className="ct__actions">
          <p className="mono ct__phone-note">{clinic.phone.note}</p>
          <WhatsAppButton />
        </div>

        <div className="ct__grid" data-ct-grid>
          {/* ── Horário ─────────────────────────────────────────────── */}
          <div className="ct__block ct__block--hours" data-ct-row>
            <h3 className="mono ct__block-title">Horário</h3>
            <table className="ct__hours">
              <tbody>
                {clinic.hours.map((h) => (
                  <tr key={h.day} data-closed={h.closed || undefined}>
                    <th scope="row">{h.day}</th>
                    <td>
                      {h.slots.map((s) => (
                        <span key={s}>{s}</span>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="ct__hours-note">
              {clinic.hours.find((h) => h.note)?.note}
            </p>
          </div>

          {/* ── Morada ──────────────────────────────────────────────── */}
          <div className="ct__block" data-ct-row>
            <h3 className="mono ct__block-title">Morada</h3>
            <address className="ct__address">
              {clinic.address.street}
              <br />
              {clinic.address.postal} {clinic.address.city}
              <br />
              {clinic.address.country}
            </address>
            <a
              className="ulink ct__maplink"
              href={mapsHref}
              target="_blank"
              rel="noreferrer"
            >
              Ver no mapa
              <span aria-hidden="true"> ↗</span>
            </a>
            <p className="mono ct__coords">
              38.6897° N · 9.3356° W
            </p>
          </div>

          {/* ── E-mail e redes ──────────────────────────────────────── */}
          <div className="ct__block" data-ct-row>
            <h3 className="mono ct__block-title">Escrever</h3>
            <a className="ulink ct__email" href={`mailto:${clinic.email.primary}`}>
              {clinic.email.primary}
            </a>
            <ul className="ct__social">
              {clinic.social.map((s) => (
                <li key={s.label}>
                  <a className="ulink" href={s.href} target="_blank" rel="noreferrer">
                    {s.label}
                    <span aria-hidden="true"> ↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <StaticMap href={mapsHref} />
      </div>
    </section>
  )
}

/**
 * Mapa esquemático desenhado à mão em SVG.
 *
 * Um iframe do Google Maps traria ~900 KB de JavaScript de terceiros,
 * cookies de rastreio e um bloco visual que ignora completamente a paleta.
 * Para "onde é isto?" basta um esquema legível que ligue ao mapa real —
 * mais rápido, mais bonito e sem consentimento de cookies.
 *
 * A geometria é uma abstracção da malha local: a Rua Cândido dos Reis a
 * atravessar, a marca no número 318.
 */
function StaticMap({ href }) {
  const ref = useRef(null)

  useEffect(() => {
    return scoped(ref.current, () => {
      gsap.fromTo(
        '[data-road]',
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 1.6,
          stagger: 0.12,
          ease: 'power2.inOut',
          scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
        },
      )
      gsap.from('[data-pin]', {
        scale: 0,
        opacity: 0,
        transformOrigin: 'center',
        duration: 0.7,
        delay: 0.8,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
      })
    })
  }, [])

  return (
    <a className="ct__map" href={href} target="_blank" rel="noreferrer" ref={ref}>
      {/* `slice` em vez de escalar: num ecrã estreito o esquema é recortado
          pelos lados (o alfinete fica ao centro) em vez de ser esmagado
          para uma faixa de 110 px de altura. */}
      <svg
        viewBox="0 0 900 300"
        preserveAspectRatio="xMidYMid slice"
        className="ct__map-svg"
        aria-hidden="true"
      >
        {/* Quarteirões, para o eixo principal ter contra que se destacar. */}
        <g className="ct__map-block">
          <rect x="60" y="34" width="200" height="86" />
          <rect x="300" y="26" width="170" height="90" />
          <rect x="510" y="20" width="230" height="92" />
          <rect x="96" y="208" width="180" height="80" />
          <rect x="320" y="202" width="210" height="82" />
          <rect x="576" y="196" width="190" height="84" />
        </g>

        <g className="ct__map-minor">
          {[92, 286, 496, 760].map((x) => (
            <path key={x} d={`M${x} 0 L${x - 28} 300`} data-road pathLength="1" strokeDasharray="1" />
          ))}
        </g>

        {/* Rua Cândido dos Reis — o eixo em que a clínica está. */}
        <path
          className="ct__map-major"
          d="M0 168 L900 152"
          data-road
          pathLength="1"
          strokeDasharray="1"
        />
        <text className="ct__map-street" x="60" y="192">RUA CÂNDIDO DOS REIS</text>

        <g data-pin transform="translate(452 158)">
          <circle r="30" className="ct__map-halo" />
          <circle r="11" className="ct__map-ring" />
          <circle r="4.5" className="ct__map-dot" />
        </g>
        <text className="ct__map-num" x="452" y="128">318</text>
      </svg>
      <span className="ct__map-label mono">
        <span>Rua Cândido dos Reis, 318 · Loja 2</span>
        <span className="ct__map-cta">Abrir no Google Maps ↗</span>
      </span>
    </a>
  )
}
