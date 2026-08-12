import { useRef, useEffect } from 'react'
import Figure from './Figure'
import { gsap, scoped } from '../lib/motion'
import './espaco.css'

/**
 * O ESPAÇO — galeria em scroll horizontal.
 *
 * Quatro fotografias reais, tratadas para a mesma paleta. São registos
 * honestos de uma clínica de bairro, não uma sessão de arquitectura — e é
 * precisamente por isso que confirmam o que o resto do site afirma.
 *
 * O horizontal justifica-se: as imagens têm rácios muito diferentes
 * (3:1, 3:4, 4:5, 1.35:1) e, empilhadas verticalmente, produziriam uma
 * coluna irregular. Numa faixa horizontal a altura é constante e a
 * diferença de largura passa a ser ritmo em vez de ruído.
 *
 * Em mobile o pin desaparece: fica uma faixa com scroll-snap, arrastável
 * com o dedo, que é o gesto nativo para isto.
 */
const PLATES = [
  { id: 'fachada', label: 'Fachada', meta: 'Rua Cândido dos Reis, 318' },
  { id: 'espera', label: 'Sala de espera', meta: 'Entrada' },
  { id: 'corredor', label: 'Corredor', meta: 'Acesso aos gabinetes' },
  { id: 'gabinete', label: 'Gabinete', meta: 'Loja 2' },
]

export default function Espaco() {
  const root = useRef(null)
  const track = useRef(null)

  useEffect(() => {
    return scoped(root.current, () => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 861px)', () => {
        const el = track.current
        if (!el) return
        const distance = () => Math.max(0, el.scrollWidth - window.innerWidth)

        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-esp-stage]',
            start: 'top top',
            // A distância de scroll acompanha a largura real do conteúdo:
            // acrescentar uma imagem não desregula o timing.
            end: () => `+=${distance() + window.innerHeight * 0.4}`,
            pin: true,
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        })

        // Contra-movimento dentro de cada placa: a imagem desliza ao
        // contrário do carril, o que dá profundidade à faixa.
        gsap.utils.toArray('[data-plate] img').forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -6 },
            {
              xPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: img.closest('[data-plate]'),
                containerAnimation: tween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          )
        })
      })

      return () => mm.revert()
    })
  }, [])

  return (
    <section className="espaco" id="espaco" ref={root} aria-labelledby="esp-h">
      <div className="espaco__stage" data-esp-stage>
        <div className="shell espaco__head">
          <div className="sec-head">
            <span className="sec-head__code">16</span>
            <h2 className="sec-head__label" id="esp-h">O espaço</h2>
            <span className="sec-head__aside">{PLATES.length} registos</span>
          </div>
        </div>

        <ul className="espaco__track" ref={track}>
          {PLATES.map((p, i) => (
            <li className="espaco__plate" key={p.id} data-plate>
              <Figure
                id={p.id}
                className="espaco__fig"
                sizes="(max-width: 860px) 82vw, 44vw"
                ratio={p.id === 'fachada' ? 1.9 : undefined}
              />
              <div className="espaco__cap">
                <span className="mono espaco__cap-i">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="espaco__cap-l">{p.label}</span>
                <span className="espaco__cap-m mono">{p.meta}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
