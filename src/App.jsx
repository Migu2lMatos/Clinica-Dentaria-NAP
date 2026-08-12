import { useState, useEffect, useCallback } from 'react'
import { useLenis } from './lib/useLenis'
import { ScrollTrigger, prefersReducedMotion } from './lib/motion'

import Preloader from './components/Preloader'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Manifesto from './components/Manifesto'
import Since2000 from './components/Since2000'
import Areas from './components/Areas'
import Director from './components/Director'
import Espaco from './components/Espaco'
import Convenios from './components/Convenios'
import Contacto from './components/Contacto'
import Footer from './components/Footer'

export default function App() {
  const [started, setStarted] = useState(prefersReducedMotion())

  useLenis()

  const onPreloaderDone = useCallback(() => setStarted(true), [])

  /* Rede de segurança: se o preloader falhar (erro, imagem que nunca
     carrega, promessa que nunca resolve), `started` nunca passaria a true e
     o hero ficaria permanentemente no estado de partida — invisível. Este
     temporizador garante que a entrada acontece de qualquer maneira. Se o
     preloader já tiver disparado, isto é um no-op. */
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), 3000)
    return () => clearTimeout(t)
  }, [])

  /* As fontes alteram a altura do texto e, com isso, todas as distâncias de
     scroll. Recalcular depois de carregarem evita gatilhos desalinhados —
     é o bug clássico de secções fixadas que "começam cedo demais". */
  useEffect(() => {
    document.documentElement.classList.add('js-ready')
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    const t = setTimeout(() => ScrollTrigger.refresh(), 1200)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      <a className="skip" href="#clinica">Saltar para o conteúdo</a>
      {!prefersReducedMotion() && <Preloader onDone={onPreloaderDone} />}

      <Nav />

      <main id="top">
        <Hero started={started} />
        <Manifesto />
        <Since2000 />
        <Areas />
        <Director />
        <Espaco />
        <Convenios />
        <Contacto />
      </main>

      <Footer />
      <div className="grain" aria-hidden="true" />
    </>
  )
}
