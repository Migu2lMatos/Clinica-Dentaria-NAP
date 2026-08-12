/**
 * Camada de movimento.
 *
 * Um único sítio onde o GSAP é configurado e onde se decide se há animação.
 * Todos os componentes perguntam a `prefersReducedMotion()` antes de animar;
 * nenhum componente importa o ScrollTrigger directamente.
 */
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* Curvas nomeadas, espelhando as do CSS. Um único vocabulário de timing
   para as duas metades do sistema. */
gsap.registerEase('reveal', (p) => 1 - Math.pow(1 - p, 4))

export { gsap, ScrollTrigger }

/* Em desenvolvimento, expor para inspecção na consola (start/end calculados,
   estado dos gatilhos). Não entra no bundle de produção. */
if (import.meta.env.DEV && typeof window !== 'undefined') {
  window.gsap = gsap
  window.ScrollTrigger = ScrollTrigger
}

const mqReduce =
  typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false, addEventListener() {}, removeEventListener() {} }

export function prefersReducedMotion() {
  return mqReduce.matches
}

export function onMotionPreferenceChange(fn) {
  mqReduce.addEventListener('change', fn)
  return () => mqReduce.removeEventListener('change', fn)
}

/** Ponto de corte único para decisões de layout em JS. Espelha o CSS. */
export const MOBILE_QUERY = '(max-width: 860px)'
export function isMobile() {
  return typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
}

/**
 * Envolve um efeito para que (a) não corra sob reduced-motion, (b) limpe
 * sempre os seus próprios ScrollTriggers, e (c) tenha um contexto GSAP
 * com escopo — indispensável com o StrictMode do React em dev, que monta
 * cada efeito duas vezes.
 *
 *   useEffect(() => scoped(ref.current, (ctx) => { ... }), [])
 */
export function scoped(scope, build, { allowReduced = false } = {}) {
  if (!allowReduced && prefersReducedMotion()) return undefined
  const ctx = gsap.context(build, scope || undefined)
  return () => ctx.revert()
}

/**
 * Revelação padrão por máscara: o alvo sobe para o lugar, cortado pelo pai.
 * Devolve o tween para permitir encadeamento em timelines.
 */
export function revealUp(targets, opts = {}) {
  const {
    y = '108%',
    duration = 1.15,
    stagger = 0.055,
    ease = 'reveal',
    delay = 0,
  } = opts
  return gsap.fromTo(
    targets,
    { yPercent: parseFloat(y), opacity: 1 },
    { yPercent: 0, duration, stagger, ease, delay },
  )
}

/**
 * Liga uma revelação à entrada no viewport. `once` por omissão: um elemento
 * que reanima sempre que se faz scroll para trás lê-se como truque, não
 * como acabamento.
 */
export function revealOnScroll(el, targets, opts = {}) {
  const { start = 'top 82%', ...rest } = opts
  return ScrollTrigger.create({
    trigger: el,
    start,
    once: true,
    onEnter: () => revealUp(targets, rest),
  })
}
