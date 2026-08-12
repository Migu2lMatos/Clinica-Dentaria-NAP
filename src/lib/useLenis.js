import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion'

/**
 * Scroll suave, conduzido pelo ticker do GSAP.
 *
 * Ponto crítico: o Lenis e o ScrollTrigger têm de partilhar o mesmo relógio.
 * Se cada um correr o seu próprio rAF, as secções fixadas (pin) tremem porque
 * o ScrollTrigger lê uma posição de scroll que o Lenis ainda vai alterar
 * nesse mesmo frame. Daí `lenis.on('scroll', ScrollTrigger.update)` e o raf
 * a ser conduzido por `gsap.ticker`, com o lagSmoothing desligado.
 *
 * Sob reduced-motion não se instancia de todo: o scroll nativo é o correcto.
 */
export function useLenis() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // Em toque, o scroll nativo é melhor do que qualquer emulação:
      // mantém o momentum do sistema e a barra de endereço colapsável.
      syncTouch: false,
      touchMultiplier: 1.6,
    })

    window.__lenis = lenis

    lenis.on('scroll', ScrollTrigger.update)

    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      delete window.__lenis
    }
  }, [])
}

/** Navegação por âncora que respeita o Lenis quando ele existe. */
export function scrollToId(id, offset = -8) {
  const el = document.getElementById(id)
  if (!el) return
  if (window.__lenis) {
    window.__lenis.scrollTo(el, { offset, duration: 1.4 })
  } else {
    el.scrollIntoView({ behavior: 'auto', block: 'start' })
  }
}
