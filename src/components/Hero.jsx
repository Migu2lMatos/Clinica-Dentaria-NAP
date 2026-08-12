import { useRef, useEffect, useLayoutEffect } from 'react'
import Figure from './Figure'
import WhatsAppButton from './WhatsApp'
import { clinic, yearsActive } from '../data/clinic'
import { gsap, ScrollTrigger, prefersReducedMotion, scoped } from '../lib/motion'
import './hero.css'

/**
 * HERO — «A mesma porta desde 2000»
 *
 * O conceito é a fotografia. A fachada é o único material verdadeiramente
 * profissional que a clínica tem, é simétrica, e é literalmente a porta que
 * está no mesmo sítio há 26 anos. Toda a composição existe para a servir.
 *
 * A revelação imita o gesto do objecto: a imagem abre-se do centro para fora,
 * como as portas de vidro que ela mostra. Não é um wipe decorativo — é o
 * comportamento da coisa fotografada.
 *
 * A imagem é usada no rácio nativo (3:1) como banda de sangria total, com a
 * tipografia a emoldurá-la em cima e em baixo. Recortá-la para preencher o
 * ecrã destruiria a simetria, que é a razão pela qual a fotografia funciona.
 */
export default function Hero({ started }) {
  const root = useRef(null)

  /**
   * Estado de partida da entrada.
   *
   * Em `useLayoutEffect`, não em `useEffect`: corre sincronamente depois de
   * o React montar o DOM e **antes de o browser pintar**. É essa garantia
   * que resolve o defeito original — o hero aparecia já montado no estado
   * final e só depois é que a animação o puxava para trás para o animar.
   *
   * Foi tentado primeiro com uma classe de espera em CSS, mas isso obriga a
   * remover a classe no instante exacto em que o GSAP escreve o seu estado
   * inline, e qualquer re-render do React no meio reafirma o atributo. Isto
   * não tem esse acoplamento: o estado inicial é escrito uma vez, em estilo
   * inline, e a animação limita-se a desfazê-lo.
   */
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined
    const ctx = gsap.context(() => {
      gsap.set('[data-hero-band]', { clipPath: 'inset(0% 50% 0% 50%)' })
      gsap.set('[data-hero-band] .fig img, [data-hero-band] .fig__lqip', { scale: 1.22 })
      gsap.set('[data-hero-line] > span', { yPercent: 112 })
      gsap.set('[data-hero-fade]', { opacity: 0, y: 14 })
      gsap.set('[data-hero-rule]', { scaleX: 0, transformOrigin: 'left center' })
      gsap.set('.hero__cue', { opacity: 0 })
    }, root)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (!started) return undefined
    return scoped(root.current, () => {
      const tl = gsap.timeline({ defaults: { ease: 'reveal' } })

      tl.to('[data-hero-band]', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6 }, 0)
        // A imagem recua de uma escala maior enquanto a máscara abre: o
        // conteúdo assenta em vez de aparecer, e disfarça o corte inicial.
        .to(
          '[data-hero-band] .fig img, [data-hero-band] .fig__lqip',
          { scale: 1, duration: 2.1 },
          0,
        )
        .to('[data-hero-line] > span', { yPercent: 0, duration: 1.25, stagger: 0.09 }, 0.15)
        .to('[data-hero-fade]', { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.6)
        .to('[data-hero-rule]', { scaleX: 1, duration: 1.4 }, 0.3)
        .to('.hero__cue', { opacity: 1, duration: 0.8 }, 1.2)
    })
  }, [started])

  /* Parallax de saída: a banda desliza mais devagar do que a página e
     escurece ligeiramente ao sair. Dá profundidade sem mover texto. */
  useEffect(() => {
    return scoped(root.current, () => {
      gsap.to('[data-hero-band] .fig', {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      })
      gsap.to('[data-hero-veil]', {
        opacity: 0.55,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'center top',
          end: 'bottom top',
          scrub: 0.8,
        },
      })
    })
  }, [])

  return (
    <header className="hero" ref={root}>
      <div className="shell hero__top">
        <p className="mono hero__eyebrow" data-hero-fade>
          <span>Medicina dentária</span>
          <span className="hero__dot" aria-hidden="true">·</span>
          <span>Carcavelos</span>
        </p>

        <h1 className="display hero__title">
          <span className="mask" data-hero-line>
            <span>A mesma porta</span>
          </span>
          <span className="mask" data-hero-line>
            <span>
              desde <em>2000</em>.
            </span>
          </span>
        </h1>
      </div>

      {/* Banda em sangria total. O rácio nativo 3:1 é respeitado em desktop;
          em ecrãs estreitos entra um recorte vertical da mesma fotografia. */}
      <div className="hero__band" data-hero-band>
        <Figure
          id="fachada"
          className="hero__fig hero__fig--wide"
          sizes="100vw"
          priority
          fill
          alt={`Fachada da ${clinic.name}, na ${clinic.address.street}, em ${clinic.address.city}.`}
        />
        <Figure
          id="fachada-porta"
          className="hero__fig hero__fig--narrow"
          sizes="100vw"
          priority
          fill
          alt=""
        />
        <div className="hero__veil" data-hero-veil aria-hidden="true" />
      </div>

      <div className="shell hero__foot">
        <div className="hero__rule" data-hero-rule aria-hidden="true" />
        <dl className="hero__meta">
          <div className="hero__meta-item" data-hero-fade>
            <dt className="mono">Morada</dt>
            <dd>
              {clinic.address.street}
              <br />
              {clinic.address.postal} {clinic.address.city}
            </dd>
          </div>
          <div className="hero__meta-item" data-hero-fade>
            <dt className="mono">Em actividade</dt>
            <dd>
              <span className="hero__years">{yearsActive}</span> anos
            </dd>
          </div>
          <div className="hero__meta-item hero__meta-item--cta" data-hero-fade>
            <dt className="sr-only">Marcação</dt>
            <dd className="hero__actions">
              <a className="btn" href={`tel:${clinic.phone.tel}`}>
                <span>Marcar consulta</span>
                <span className="btn__arrow" aria-hidden="true">→</span>
              </a>
              <WhatsAppButton />
            </dd>
          </div>
        </dl>
      </div>

      <ScrollCue />
    </header>
  )
}

/** Indicador de scroll: uma linha que se esvazia e reenche continuamente. */
function ScrollCue() {
  const ref = useRef(null)

  useEffect(() => {
    return scoped(ref.current, () => {
      gsap.fromTo(
        '[data-cue-fill]',
        { scaleY: 0, transformOrigin: 'top center' },
        {
          scaleY: 1,
          duration: 1.5,
          ease: 'power2.inOut',
          repeat: -1,
          repeatDelay: 0.15,
          transformOrigin: 'top center',
          onRepeat() {
            gsap.set(this.targets(), { transformOrigin: 'top center' })
          },
        },
      )
      // Desaparece assim que o utilizador percebe a mensagem.
      ScrollTrigger.create({
        start: 60,
        onEnter: () => gsap.to(ref.current, { opacity: 0, duration: 0.35 }),
        onLeaveBack: () => gsap.to(ref.current, { opacity: 1, duration: 0.35 }),
      })
    })
  }, [])

  return (
    <div className="hero__cue" ref={ref} aria-hidden="true">
      <span className="mono">Scroll</span>
      <span className="hero__cue-track">
        <span className="hero__cue-fill" data-cue-fill />
      </span>
    </div>
  )
}
