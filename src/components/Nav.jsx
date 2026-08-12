import { useRef, useEffect, useState } from 'react'
import { clinic, nav } from '../data/clinic'
import { scrollToId } from '../lib/useLenis'
import { gsap, ScrollTrigger, scoped, prefersReducedMotion } from '../lib/motion'
import './nav.css'

/**
 * Cabeçalho.
 *
 * Comportamento: transparente sobre o hero, ganha fundo e régua quando sai
 * dele, esconde-se ao descer e reaparece ao subir. O objectivo é devolver
 * o ecrã inteiro à leitura e ter a marcação sempre a um gesto de distância.
 *
 * O scrollspy usa ScrollTrigger em vez de IntersectionObserver porque as
 * secções fixadas (pin) mentem ao IO: o elemento continua a intersectar
 * durante todo o pin e o indicador congela.
 */
export default function Nav() {
  const root = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(null)

  /* ── Esconder/mostrar + estado sólido ───────────────────────────── */
  useEffect(() => {
    const el = root.current
    if (!el) return undefined

    if (prefersReducedMotion()) {
      // Sem movimento, o cabeçalho é simplesmente sempre sólido e visível.
      el.dataset.solid = ''
      return undefined
    }

    let last = 0
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll()
        if (y > window.innerHeight * 0.72) el.dataset.solid = ''
        else delete el.dataset.solid

        // Nunca esconder com o menu aberto nem no topo da página.
        if (open || y < 120) { delete el.dataset.hidden; last = y; return }
        if (y > last + 6) el.dataset.hidden = ''
        else if (y < last - 6) delete el.dataset.hidden
        last = y
      },
    })
    return () => st.kill()
  }, [open])

  /* ── Scrollspy ──────────────────────────────────────────────────── */
  useEffect(() => {
    const triggers = nav
      .map((n) => {
        const el = document.getElementById(n.id)
        if (!el) return null
        return ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          onToggle: (self) => { if (self.isActive) setActive(n.id) },
        })
      })
      .filter(Boolean)
    return () => triggers.forEach((t) => t.kill())
  }, [])

  /* ── Painel mobile ──────────────────────────────────────────────── */
  useEffect(() => {
    document.body.dataset.locked = open ? 'true' : 'false'
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start()
    if (!open) return undefined

    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    return scoped(root.current, () => {
      gsap.from('[data-menu-item]', {
        yPercent: 105,
        opacity: 0,
        duration: 0.75,
        stagger: 0.055,
        ease: 'reveal',
        delay: 0.1,
      })
    })
  }, [open])

  const go = (e, id) => {
    e.preventDefault()
    setOpen(false)
    // Espera o desbloqueio do scroll antes de deslocar, senão o Lenis
    // ainda está parado e o salto não acontece.
    requestAnimationFrame(() => scrollToId(id))
  }

  return (
    <>
      <header className="nav" ref={root} data-open={open || undefined}>
        <div className="shell nav__bar">
          <a
            className="nav__brand"
            href="#top"
            onClick={(e) => { e.preventDefault(); setOpen(false); window.__lenis ? window.__lenis.scrollTo(0, { duration: 1.2 }) : window.scrollTo(0, 0) }}
            aria-label={`${clinic.name} — início`}
          >
            <span className="nav__mark" aria-hidden="true">
              <ToothMark />
            </span>
            <span className="nav__brand-txt">
              <span className="nav__brand-1">Clínica Dentária</span>
              <span className="nav__brand-2 mono">Dr. Nuno Alves Pereira</span>
            </span>
          </a>

          <nav className="nav__links" aria-label="Navegação principal">
            <ul>
              {nav.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={(e) => go(e, n.id)}
                    data-current={active === n.id || undefined}
                  >
                    <span className="nav__link-code mono">{n.code}</span>
                    <span>{n.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav__end">
            <a className="nav__tel" href={`tel:${clinic.phone.tel}`}>
              <span className="mono">{clinic.phone.display}</span>
            </a>
            <button
              className="nav__toggle"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="nav-panel"
            >
              <span className="sr-only">{open ? 'Fechar menu' : 'Abrir menu'}</span>
              <span className="nav__toggle-box" aria-hidden="true">
                <span /><span />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Painel de ecrã inteiro em mobile */}
      <div className="navpanel" id="nav-panel" data-open={open || undefined} inert={open ? undefined : ''}>
        <ul className="navpanel__list">
          {nav.map((n) => (
            <li key={n.id} className="mask">
              <a href={`#${n.id}`} onClick={(e) => go(e, n.id)} data-menu-item>
                <span className="navpanel__code mono">{n.code}</span>
                <span className="navpanel__label display">{n.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="navpanel__foot">
          <a className="btn" href={`tel:${clinic.phone.tel}`}>
            <span>{clinic.phone.display}</span>
            <span className="btn__arrow" aria-hidden="true">→</span>
          </a>
          <p className="mono navpanel__addr">
            {clinic.address.street}<br />
            {clinic.address.postal} {clinic.address.city}
          </p>
        </div>
      </div>
    </>
  )
}

/** Marca — o dente do logótipo redesenhado em traço, não o JPEG. */
export function ToothMark({ size = 20 }) {
  return (
    <svg width={size} height={size * 1.16} viewBox="0 0 24 28" fill="none">
      <path
        d="M12 3.2C9.6 1.4 6.4 1 4.3 2.6 2.1 4.3 1.6 7.6 2.4 11c.6 2.5 1.1 4 1.4 6.4.3 2.3.3 4.6 1 6.4.5 1.4 1.8 2.4 2.9 1.9 1.2-.5 1.4-2.2 1.6-4 .2-1.9.5-3.9 1.4-4.9.4-.4 1.2-.5 1.7 0 .9 1 1.2 3 1.4 4.9.2 1.8.4 3.5 1.6 4 1.1.5 2.4-.5 2.9-1.9.7-1.8.7-4.1 1-6.4.3-2.4.8-3.9 1.4-6.4.8-3.4.3-6.7-1.9-8.4C19.6 1 16.4 1.4 14 3.2c-.6.5-1.4.5-2 0Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}
