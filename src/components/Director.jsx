import { useRef, useEffect } from 'react'
import Figure from './Figure'
import { clinic, yearsActive } from '../data/clinic'
import { gsap, scoped } from '../lib/motion'
import SplitReveal from './SplitReveal'
import './director.css'

/**
 * DIRECÇÃO CLÍNICA
 *
 * O site anterior tinha nomes de equipa inventados por um template
 * (J. Nunes, D. Correia, T. Quintino) que não correspondem a ninguém. Aqui
 * só aparece quem está confirmado: uma pessoa.
 *
 * O retrato real entrou depois de a secção estar construída. Existe apenas
 * como avatar de 200×200, portanto é usado à escala de uma foto de autor —
 * pequeno, preciso, ao lado do cargo. Ampliá-lo para ocupar meia coluna
 * dava uma mancha, e uma cara desfocada destrói mais confiança do que
 * nenhuma cara.
 *
 * O nome continua a ser o elemento grande: o retrato apresenta-o, não o
 * substitui. Se a clínica fornecer o original em alta resolução, aumentar
 * `--portrait-size` é a única alteração necessária.
 */
export default function Director() {
  const root = useRef(null)

  useEffect(() => {
    return scoped(root.current, () => {
      gsap.from('[data-dir-fact]', {
        opacity: 0,
        y: 22,
        duration: 0.9,
        stagger: 0.08,
        ease: 'reveal',
        scrollTrigger: { trigger: '[data-dir-facts]', start: 'top 85%', once: true },
      })
      // O retrato revela-se por cortina vertical, como as outras imagens,
      // mas mais depressa: é pequeno e não deve atrasar a leitura do nome.
      gsap.fromTo(
        '[data-dir-byline] .fig',
        { clipPath: 'inset(0% 0% 100% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.9,
          ease: 'reveal',
          scrollTrigger: { trigger: '[data-dir-byline]', start: 'top 88%', once: true },
        },
      )
      gsap.from('[data-dir-byline] .dir__byline-txt', {
        opacity: 0,
        x: -12,
        duration: 0.8,
        delay: 0.2,
        ease: 'reveal',
        scrollTrigger: { trigger: '[data-dir-byline]', start: 'top 88%', once: true },
      })

      gsap.fromTo(
        '[data-dir-img]',
        { clipPath: 'inset(0% 0% 100% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.5,
          ease: 'reveal',
          scrollTrigger: { trigger: '[data-dir-img]', start: 'top 82%', once: true },
        },
      )
      gsap.fromTo(
        '[data-dir-img] img',
        { scale: 1.2 },
        {
          scale: 1,
          duration: 1.8,
          ease: 'reveal',
          scrollTrigger: { trigger: '[data-dir-img]', start: 'top 82%', once: true },
        },
      )
    })
  }, [])

  // "Função" saiu daqui: passou a viver na assinatura, junto ao retrato.
  const facts = [
    { k: 'Formação', v: clinic.director.degree, sub: clinic.director.school },
    { k: 'Local', v: clinic.address.city, sub: `${yearsActive} anos na mesma morada` },
  ]

  return (
    <section className="section dir invert" id="direcao" ref={root} aria-labelledby="dir-h">
      <div className="shell">
        <div className="sec-head">
          <span className="sec-head__code">15</span>
          <h2 className="sec-head__label" id="dir-h">Direcção clínica</h2>
        </div>

        <div className="dir__grid">
          <div className="dir__main">
            {/* Retrato e nome partilham a mesma linha de base e a mesma
                altura: lêem-se como um bloco de cabeçalho, não como duas
                peças empilhadas. */}
            <div className="dir__head" data-dir-byline>
              <Figure
                id="retrato"
                className="dir__portrait"
                sizes="(max-width: 560px) 40vw, 200px"
                ratio={108 / 131}
              />
              <div className="dir__head-txt">
                <p className="dir__byline-txt">
                  <span className="mono dir__byline-role">{clinic.director.role}</span>
                  <span className="dir__byline-since">Desde {clinic.founded}</span>
                </p>
                <SplitReveal as="p" className="display dir__name js-reveal">
                  Dr. Nuno<br />Alves Pereira
                </SplitReveal>
              </div>
            </div>

            <dl className="dir__facts" data-dir-facts>
              {facts.map((f) => (
                <div className="dir__fact" key={f.k} data-dir-fact>
                  <dt className="mono">{f.k}</dt>
                  <dd>
                    {f.v}
                    <span className="dir__fact-sub">{f.sub}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="dir__side">
            <Figure
              id="gabinete"
              className="dir__img"
              data-dir-img
              sizes="(max-width: 900px) 100vw, 32vw"
            />
            <p className="dir__cap mono">Gabinete de tratamento — Loja 2</p>
          </div>
        </div>
      </div>
    </section>
  )
}
