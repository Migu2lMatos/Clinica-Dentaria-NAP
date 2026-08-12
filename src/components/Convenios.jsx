import { useRef, useEffect } from 'react'
import { conventions } from '../data/clinic'
import { gsap, scoped } from '../lib/motion'
import './convenios.css'

/**
 * CONVÉNIOS
 *
 * Oito entidades confirmadas. Sem logótipos: não existem ficheiros de marca
 * e reproduzi-los a partir de capturas de ecrã seria mau graficamente e
 * duvidoso em termos de direitos. Postos em tipografia, à escala, ficam
 * melhor — e "Cheque Dentista" ao lado de "Ordem dos Advogados" diz mais
 * do que uma fila de PNG desalinhados.
 *
 * A revelação é escalonada por índice, com um fio a desenhar-se por baixo
 * de cada entrada.
 */
export default function Convenios() {
  const root = useRef(null)

  useEffect(() => {
    return scoped(root.current, () => {
      gsap.from('[data-conv] > span', {
        yPercent: 110,
        duration: 1,
        stagger: 0.06,
        ease: 'reveal',
        scrollTrigger: { trigger: '[data-conv-list]', start: 'top 82%', once: true },
      })
      gsap.from('[data-conv-rule]', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.1,
        stagger: 0.06,
        ease: 'reveal',
        scrollTrigger: { trigger: '[data-conv-list]', start: 'top 82%', once: true },
      })
    })
  }, [])

  return (
    <section className="section conv" id="convenios" ref={root} aria-labelledby="conv-h">
      <div className="shell">
        <div className="sec-head">
          <span className="sec-head__code">17</span>
          <h2 className="sec-head__label" id="conv-h">Convénios e seguros</h2>
          <span className="sec-head__aside">{conventions.length} entidades</span>
        </div>

        <ul className="conv__list" data-conv-list>
          {conventions.map((c, i) => (
            <li className="conv__item" key={c}>
              <span className="conv__rule" data-conv-rule aria-hidden="true" />
              <span className="mono conv__i">{String(i + 1).padStart(2, '0')}</span>
              <span className="mask conv__name" data-conv>
                <span>{c}</span>
              </span>
            </li>
          ))}
        </ul>

        <p className="conv__note">
          Confirme a cobertura do seu plano no momento da marcação.
        </p>
      </div>
    </section>
  )
}
