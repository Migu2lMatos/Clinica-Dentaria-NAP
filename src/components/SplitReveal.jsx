import { useRef, useEffect } from 'react'
import SplitType from 'split-type'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'

/**
 * Revelação de texto linha a linha, cortada por máscara.
 *
 * Duas armadilhas resolvidas aqui:
 *
 * 1. O SplitType mede as linhas na largura actual. Ao redimensionar, as
 *    quebras mudam e a divisão fica errada — daí o `revert()` + nova divisão
 *    num ResizeObserver, com debounce.
 * 2. Dividir antes de as fontes carregarem gera linhas medidas na fonte de
 *    recurso. `document.fonts.ready` evita o reflow visível.
 *
 * Sob reduced-motion não divide nada: o texto fica no DOM tal como escrito,
 * o que também é melhor para leitores de ecrã.
 */
export default function SplitReveal({
  as: Tag = 'div',
  children,
  className = '',
  stagger = 0.075,
  delay = 0,
  duration = 1.2,
  start = 'top 84%',
  trigger = true,
  play,
  ...rest
}) {
  const ref = useRef(null)
  const splitRef = useRef(null)
  const tlRef = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return undefined

    let st
    let ro
    let cancelled = false

    const build = () => {
      if (cancelled) return
      splitRef.current?.revert()
      const split = new SplitType(el, {
        types: 'lines',
        lineClass: 'sr-line',
        tagName: 'span',
      })
      splitRef.current = split

      // Cada linha ganha um invólucro com overflow:hidden para a máscara.
      split.lines.forEach((line) => {
        const wrap = document.createElement('span')
        wrap.className = 'sr-mask'
        line.parentNode.insertBefore(wrap, line)
        wrap.appendChild(line)
      })

      gsap.set(split.lines, { yPercent: 110 })
      gsap.set(el, { opacity: 1 })

      const tl = gsap.timeline({ paused: true }).to(split.lines, {
        yPercent: 0,
        duration,
        stagger,
        delay,
        ease: 'reveal',
      })
      tlRef.current = tl

      if (trigger) {
        st?.kill()
        st = ScrollTrigger.create({
          trigger: el,
          start,
          once: true,
          onEnter: () => tl.play(),
        })
      }
    }

    let raf
    const rebuild = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const wasComplete = tlRef.current?.progress() === 1
        st?.kill()
        build()
        // Se já tinha sido revelado, não voltar a escondê-lo ao redimensionar.
        if (wasComplete) tlRef.current?.progress(1)
      })
    }

    document.fonts.ready.then(() => {
      if (cancelled) return
      build()
      let w = window.innerWidth
      ro = new ResizeObserver(() => {
        // Ignora as mudanças só de altura (barra de endereço em mobile),
        // que não alteram as quebras de linha.
        if (window.innerWidth === w) return
        w = window.innerWidth
        rebuild()
      })
      ro.observe(document.body)
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      ro?.disconnect()
      st?.kill()
      tlRef.current?.kill()
      splitRef.current?.revert()
    }
  }, [stagger, delay, duration, start, trigger])

  // Permite que um pai (ex.: o hero, após o preloader) dispare a revelação.
  useEffect(() => {
    if (play) tlRef.current?.play()
  }, [play])

  return (
    <Tag
      ref={ref}
      className={`split-reveal ${className}`}
      data-sr=""
      {...rest}
    >
      {children}
    </Tag>
  )
}
