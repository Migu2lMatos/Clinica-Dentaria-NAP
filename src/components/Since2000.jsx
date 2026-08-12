import { useRef, useEffect } from 'react'
import Figure from './Figure'
import { clinic, currentYear, yearsActive } from '../data/clinic'
import { gsap, scoped, prefersReducedMotion } from '../lib/motion'
import './since.css'

/**
 * DESDE 2000 — secção fixada, com o ano a correr no scroll.
 *
 * O hero afirma o facto; esta secção fá-lo sentir. O numeral ocupa a largura
 * do ecrã e conta de 2000 até ao ano corrente enquanto a secção está presa,
 * de modo que o utilizador atravessa fisicamente vinte e seis anos.
 *
 * O ano final é calculado, não escrito: em Janeiro o site actualiza-se
 * sozinho e nunca fica a afirmar uma idade errada.
 *
 * O pin é desligado em mobile — prender a página num telemóvel rouba o
 * controlo ao utilizador e o numeral a 30vw já é suficientemente grande.
 */
export default function Since2000() {
  const root = useRef(null)
  const numRef = useRef(null)

  useEffect(() => {
    return scoped(root.current, () => {
      const el = numRef.current
      const mm = gsap.matchMedia()

      mm.add(
        {
          desk: '(min-width: 861px)',
          mob: '(max-width: 860px)',
        },
        (ctx) => {
          const { desk } = ctx.conditions
          const counter = { v: clinic.founded }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: '[data-since-stage]',
              start: desk ? 'top top' : 'top 70%',
              end: desk ? '+=180%' : 'bottom 40%',
              scrub: 0.7,
              pin: desk ? '[data-since-stage]' : false,
              anticipatePin: desk ? 1 : 0,
            },
          })

          tl.to(counter, {
            v: currentYear,
            ease: 'none',
            snap: { v: 1 },
            onUpdate: () => { if (el) el.textContent = Math.round(counter.v) },
          })
            // A fotografia do corredor revela-se em contraponto: enquanto o
            // número avança, o espaço abre-se. Escala em vez de altura,
            // para não provocar reflow durante o scrub.
            .fromTo(
              '[data-since-img]',
              { clipPath: 'inset(38% 0% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' },
              0,
            )
            .fromTo('[data-since-img] img', { scale: 1.18 }, { scale: 1, ease: 'none' }, 0)
            .fromTo('[data-since-caption]', { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.3 }, 0.55)
        },
      )

      return () => mm.revert()
    })
  }, [])

  return (
    <section className="section since" id="desde-2000" ref={root} aria-labelledby="since-h">
      <div className="since__stage" data-since-stage>
        <div className="shell since__inner">
          <div className="sec-head">
            <span className="sec-head__code">13</span>
            <h2 className="sec-head__label" id="since-h">Desde 2000</h2>
            <span className="sec-head__aside">
              {yearsActive} anos na mesma morada
            </span>
          </div>

          <div className="since__body">
            <p className="since__num" aria-hidden="true">
              <span ref={numRef}>
                {prefersReducedMotion() ? currentYear : clinic.founded}
              </span>
            </p>
            <p className="sr-only">
              A clínica abriu em {clinic.founded} e está em actividade há{' '}
              {yearsActive} anos na mesma morada.
            </p>

            <Figure
              id="corredor"
              className="since__img"
              data-since-img
              sizes="(max-width: 860px) 60vw, 26vw"
            />

            <p className="since__caption prose" data-since-caption>
              {yearsActive} anos na mesma loja, com a mesma direcção clínica.
              Numa área onde as portas abrem e fecham depressa, continuar no
              mesmo sítio é, por si só, uma informação.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
