import { useRef, useEffect, useState, useCallback } from 'react'
import { areas, specialties } from '../data/clinic'
import { gsap, scoped, prefersReducedMotion, isMobile } from '../lib/motion'
import ToothArch from './ToothArch'
import './areas.css'

/**
 * ÁREAS CLÍNICAS E VALORES
 *
 * Serviços e preços são a mesma secção, de propósito.
 *
 * Esta clínica publica os seus valores — €20 uma observação — o que quase
 * nenhuma clínica dita premium faz. Esconder isso atrás de "peça orçamento"
 * seria deitar fora o único diferenciador verificável que o negócio tem.
 * Logo: o preço não é uma nota de rodapé, é o elemento maior do ecrã.
 *
 * Em vez de nove cartões, uma lista editorial à esquerda e, à direita, um
 * numeral gigante que responde à linha activa. Sem imagens inventadas para
 * encher — só tipografia e um número que muda.
 *
 * O numeral é fixo (sticky) em desktop. Em mobile isso não funciona (não há
 * hover e a coluna não cabe), por isso o preço passa a viver dentro de cada
 * linha, alinhado à direita, e a lista transforma-se numa tabela de leitura.
 */
export default function Areas() {
  const root = useRef(null)
  const [active, setActive] = useState(0)
  const [mobile, setMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)')
    const sync = () => setMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    return scoped(root.current, () => {
      gsap.from('[data-area-row]', {
        yPercent: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.045,
        ease: 'reveal',
        scrollTrigger: { trigger: '[data-area-list]', start: 'top 78%', once: true },
      })
      gsap.from('[data-spec]', {
        opacity: 0,
        y: 16,
        duration: 0.7,
        stagger: 0.05,
        ease: 'reveal',
        scrollTrigger: { trigger: '[data-spec-block]', start: 'top 88%', once: true },
      })
    })
  }, [])

  const item = areas[active]

  return (
    <section className="section areas" id="areas" ref={root} aria-labelledby="areas-h">
      <div className="shell">
        <div className="sec-head">
          <span className="sec-head__code">14</span>
          <h2 className="sec-head__label" id="areas-h">Áreas clínicas e valores</h2>
          <span className="sec-head__aside">Valores em euros</span>
        </div>

        <div className="areas__grid">
          {/* ── Lista ──────────────────────────────────────────────── */}
          <ul className="areas__list" data-area-list>
            {areas.map((a, i) => (
              <AreaRow
                key={a.code}
                area={a}
                index={i}
                active={i === active}
                mobile={mobile}
                onActivate={setActive}
              />
            ))}
          </ul>

          {/* ── Numeral ────────────────────────────────────────────── */}
          {!mobile && (
            <aside className="areas__panel" aria-hidden="true">
              <div className="areas__panel-inner">
                <ToothArch className="areas__arch" activeCode={item.code} />
                <div className="areas__readout">
                  <span className="mono areas__readout-code">FDI {item.code}</span>
                  <PriceDisplay item={item} />
                  <p className="areas__readout-name">{item.name}</p>
                  {(item.meta || item.note) && (
                    <p className="areas__readout-note">
                      {item.meta}
                      {item.meta && item.note ? ' — ' : ''}
                      {item.note}
                    </p>
                  )}
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* ── Áreas sem valor publicado ────────────────────────────── */}
        <div className="areas__spec" data-spec-block>
          <p className="mono areas__spec-title">Outras áreas</p>
          <ul className="areas__spec-list">
            {specialties.map((s) => (
              <li key={s.code} data-spec>
                <span className="mono areas__spec-code">{s.code}</span>
                <span>{s.name}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="areas__disclaimer">
          Valores indicativos publicados pela clínica. Confirme na marcação.
        </p>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
function AreaRow({ area, index, active, mobile, onActivate }) {
  const activate = () => onActivate(index)

  return (
    <li
      className="areas__row"
      data-area-row
      data-active={active || undefined}
      onMouseEnter={mobile ? undefined : activate}
      onFocus={activate}
      /* A linha inteira é focável para que o numeral responda ao teclado
         exactamente como responde ao rato. Não é um controlo — não navega
         para lado nenhum — daí não ser um <button>: é uma região com foco
         que descreve o preço já presente no DOM em mobile. */
      tabIndex={mobile ? -1 : 0}
    >
      <span className="mono areas__code">{area.code}</span>
      <span className="areas__name">{area.name}</span>
      {area.meta && <span className="areas__meta">{area.meta}</span>}
      <span className="areas__price mono">
        {area.from && <span className="areas__from">desde&nbsp;</span>}
        {area.price} €{area.unit && <span className="areas__unit">{area.unit}</span>}
      </span>
      <span className="areas__line" aria-hidden="true" />
    </li>
  )
}

/* ------------------------------------------------------------------ *
 * Numeral gigante. Anima do valor anterior para o novo em vez de trocar
 * de repente: a contagem torna a diferença de preço perceptível, que é
 * exactamente o que a secção quer comunicar.
 * ------------------------------------------------------------------ */
function PriceDisplay({ item }) {
  const ref = useRef(null)
  const prev = useRef(item.price)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const to = item.price

    if (prefersReducedMotion()) {
      el.textContent = String(to)
      prev.current = to
      return
    }

    const obj = { v: prev.current }
    const tween = gsap.to(obj, {
      v: to,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => { el.textContent = String(Math.round(obj.v)) },
      onComplete: () => { prev.current = to },
    })
    return () => tween.kill()
  }, [item.price])

  return (
    <p className="areas__figure">
      {item.from && <span className="areas__figure-from mono">desde</span>}
      <span className="areas__figure-num" ref={ref}>{item.price}</span>
      <span className="areas__figure-cur">€</span>
      {item.unit && <span className="areas__figure-unit mono">{item.unit}</span>}
    </p>
  )
}
