import { useRef, useEffect } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { clinic } from '../data/clinic'
import './preloader.css'

/**
 * Cortina de entrada.
 *
 * Um preloader só se justifica se comprar tempo real. Este espera pelas
 * fontes (o site é tipografia; texto a trocar de fonte à vista destrói a
 * primeira impressão) e pela fotografia da fachada, que é o hero. Depois
 * levanta — no máximo 1,4 s, mesmo que a rede esteja má: uma cortina que
 * fica presa é pior do que uma imagem a carregar.
 *
 * Sob reduced-motion não existe: `onDone` é chamado no primeiro frame.
 */
export default function Preloader({ onDone }) {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current

    if (prefersReducedMotion()) {
      document.body.dataset.locked = 'false'
      el?.remove()
      onDone()
      return undefined
    }

    document.body.dataset.locked = 'true'
    let killed = false

    const ready = Promise.all([
      document.fonts.ready,
      new Promise((res) => {
        const img = new Image()
        img.onload = img.onerror = res
        img.src = '/media/fachada-1600.webp'
      }),
      // Piso mínimo: sem isto, numa ligação rápida a cortina pisca.
      new Promise((res) => setTimeout(res, 620)),
    ])

    const cap = new Promise((res) => setTimeout(res, 1400))

    const tl = gsap.timeline()
    tl.to('[data-pre-bar]', { scaleX: 1, duration: 1.15, ease: 'power2.inOut' }, 0)
      .fromTo('[data-pre-line] > span',
        { yPercent: 105 },
        { yPercent: 0, duration: 0.9, stagger: 0.08, ease: 'reveal' }, 0.1)

    Promise.race([ready, cap]).then(() => {
      if (killed) return
      const out = gsap.timeline({
        onComplete: () => {
          document.body.dataset.locked = 'false'
          el?.remove()
        },
      })
      out
        .to('[data-pre-bar]', { scaleX: 1, duration: 0.24, ease: 'power2.out' }, 0)
        .to('[data-pre-line] > span', {
          yPercent: -105, duration: 0.6, stagger: 0.05, ease: 'power3.in',
        }, 0.1)
        // A cortina sobe revelando o hero por baixo — o mesmo gesto de
        // abertura que a banda fotográfica faz a seguir.
        .to(el, {
          yPercent: -100, duration: 1, ease: 'expo.inOut',
        }, 0.35)
        // Arranca o hero a meio da subida da cortina, não depois dela: as duas
        // metades da entrada encadeiam-se em vez de acontecerem em fila.
        .call(onDone, null, 0.55)
    })

    return () => {
      killed = true
      tl.kill()
      document.body.dataset.locked = 'false'
    }
  }, [onDone])

  if (prefersReducedMotion()) return null

  return (
    <div className="pre" ref={root} aria-hidden="true">
      <div className="pre__inner shell">
        <p className="pre__line mask" data-pre-line>
          <span>{clinic.name}</span>
        </p>
        <p className="pre__line pre__line--sub mask" data-pre-line>
          <span className="mono">
            Carcavelos · Desde {clinic.founded}
          </span>
        </p>
      </div>
      <div className="pre__track">
        <div className="pre__bar" data-pre-bar />
      </div>
    </div>
  )
}
