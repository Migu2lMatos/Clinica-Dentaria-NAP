import { useRef, useEffect } from 'react'
import { gsap, scoped } from '../lib/motion'
import Figure from './Figure'
import './manifesto.css'

/**
 * A CLÍNICA — declaração acesa pelo scroll.
 *
 * A afirmação central do site. Deliberadamente não faz promessas clínicas:
 * não existe material que sustente "sorrisos perfeitos" ou taxas de sucesso.
 * O que se pode afirmar com verdade é uma postura — saber o que se faz,
 * dizer o preço antes de começar, e continuar aberto no ano seguinte. Isso
 * é verificável (os preços estão publicados; a morada é a mesma desde 2000)
 * e é mais persuasivo do que qualquer superlativo.
 *
 * As palavras acendem-se de --ink-mute para --ink à medida que a secção
 * atravessa o ecrã. O efeito é conhecido, mas aqui tem função: obriga a
 * ler ao ritmo de uma frase dita devagar.
 */
const LINE =
  'Não prometemos sorrisos perfeitos. Prometemos saber o que estamos a fazer, dizer-lhe quanto custa antes de começar, e continuar aqui no ano que vem.'

export default function Manifesto() {
  const root = useRef(null)
  const words = LINE.split(' ')

  useEffect(() => {
    return scoped(root.current, () => {
      gsap.to('[data-word]', {
        color: 'var(--ink)',
        ease: 'none',
        stagger: 0.5,
        scrollTrigger: {
          trigger: '[data-statement]',
          start: 'top 78%',
          end: 'bottom 58%',
          scrub: 0.55,
        },
      })

      gsap.from('[data-mani-aside]', {
        opacity: 0,
        y: 26,
        duration: 1,
        ease: 'reveal',
        scrollTrigger: { trigger: '[data-mani-aside]', start: 'top 88%', once: true },
      })

      // Parallax interno da fotografia: a imagem desloca-se dentro do seu
      // próprio recorte, sem mover a caixa. Sem reflow, só transform.
      gsap.fromTo(
        '[data-mani-img] img, [data-mani-img] .fig__lqip',
        { yPercent: -7 },
        {
          yPercent: 7,
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-mani-img]',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        },
      )
    })
  }, [])

  return (
    <section className="section mani" id="clinica" ref={root} aria-labelledby="mani-h">
      <div className="shell">
        <div className="sec-head">
          <span className="sec-head__code">12</span>
          <h2 className="sec-head__label" id="mani-h">A clínica</h2>
        </div>

        <p className="display mani__statement" data-statement>
          {words.map((w, i) => (
            <span key={i} data-word>
              {w}{' '}
            </span>
          ))}
        </p>

        <div className="mani__foot">
          <Figure
            id="instrumentos"
            className="mani__img"
            data-mani-img
            sizes="(max-width: 900px) 100vw, 34vw"
          />
          <div className="mani__aside prose" data-mani-aside>
            <p>
              Uma clínica de bairro, na mesma loja da Rua Cândido dos Reis
              desde 2000. Trabalho de medicina dentária geral e de
              especialidade, com os valores de consulta publicados — não é
              preciso pedir para saber quanto custa.
            </p>
            <p className="mani__aside-note">
              Convencionada com oito entidades, incluindo o Cheque Dentista.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
