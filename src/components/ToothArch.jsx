import { useRef, useEffect, useMemo } from 'react'
import { gsap, scoped } from '../lib/motion'

/**
 * Arcada dentária em notação FDI.
 *
 * O motivo gráfico próprio do site. A notação FDI (ISO 3950) numera cada
 * dente por quadrante: 11–18 no quadrante superior direito, 21–28 no
 * superior esquerdo. É um sistema real, exclusivo da medicina dentária, e
 * é o que dá ao site um sistema de indexação que nenhum template tem —
 * as secções e as áreas clínicas usam os mesmos números.
 *
 * Convenção de leitura: como numa ficha clínica, o lado direito do paciente
 * aparece à esquerda de quem vê. Daí a ordem 18→11, depois 21→28.
 *
 * Os dentes são posicionados ao longo de uma elipse e rodados para a
 * tangente, com larguras/alturas por tipo (molares largos, incisivos
 * estreitos). Tudo geometria — nenhum ficheiro externo.
 */

// 18 17 16 15 14 13 12 11 | 21 22 23 24 25 26 27 28
const CODES = [
  '18', '17', '16', '15', '14', '13', '12', '11',
  '21', '22', '23', '24', '25', '26', '27', '28',
]
// molar, molar, molar, pré-molar, pré-molar, canino, incisivo lateral, incisivo central
const HALF_W = [23, 23, 21.5, 17, 16, 15, 12.5, 14.5]
const HALF_H = [25, 26.5, 28, 30, 31.5, 34, 30, 28]
const W = [...HALF_W, ...HALF_W.slice().reverse()]
const H = [...HALF_H, ...HALF_H.slice().reverse()]

const VB = { w: 460, h: 300 }

function buildTeeth() {
  const cx = VB.w / 2
  const cy = 60
  const rx = 176
  const ry = 190
  const a0 = Math.PI * 0.995 // ligeiramente aquém de 180° para as extremidades
  const a1 = Math.PI * 2.005

  return CODES.map((code, i) => {
    const t = i / (CODES.length - 1)
    const a = a0 + (a1 - a0) * t
    const x = cx + rx * Math.cos(a)
    const y = cy - ry * Math.sin(a)
    // Tangente da elipse → rotação do dente, para as coroas apontarem
    // para fora da arcada como numa ficha real.
    const deg = (Math.atan2(ry * Math.cos(a), rx * Math.sin(a)) * 180) / Math.PI
    return { code, x, y, w: W[i], h: H[i], deg: -deg }
  })
}

export default function ToothArch({ className = '', activeCode }) {
  const ref = useRef(null)
  const teeth = useMemo(buildTeeth, [])

  /* Desenho progressivo no scroll: cada contorno traça-se por
     stroke-dashoffset. `pathLength="1"` normaliza o comprimento, o que
     evita ter de medir cada forma. */
  useEffect(() => {
    return scoped(ref.current, () => {
      gsap.fromTo(
        '[data-tooth] rect',
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 1.1,
          stagger: { each: 0.035, from: 'center' },
          ease: 'power2.out',
          scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
        },
      )
    })
  }, [])

  return (
    <svg
      ref={ref}
      className={`arch ${className}`}
      viewBox={`0 0 ${VB.w} ${VB.h}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {teeth.map((t) => {
        const on = t.code === activeCode
        return (
          <g
            key={t.code}
            data-tooth
            data-on={on || undefined}
            transform={`translate(${t.x.toFixed(2)} ${t.y.toFixed(2)}) rotate(${t.deg.toFixed(2)})`}
          >
            <rect
              x={-t.w / 2}
              y={-t.h / 2}
              width={t.w}
              height={t.h}
              rx={t.w * 0.34}
              pathLength="1"
              strokeDasharray="1"
            />
          </g>
        )
      })}
    </svg>
  )
}
