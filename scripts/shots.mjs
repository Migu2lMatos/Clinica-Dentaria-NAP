/**
 * Captura de ecrã para revisão de design.
 *
 * Dois cuidados aprendidos à custa de projectos anteriores:
 *
 *  1. O Chrome headless anuncia `prefers-reduced-motion: reduce`. Como todo
 *     o site desliga a animação nesse caso, sem emular `no-preference`
 *     estaríamos a rever uma versão que nenhum utilizador vê.
 *  2. Secções fixadas com ScrollTrigger precisam de scroll real e faseado.
 *     Um `scrollTo` instantâneo salta os pins e produz capturas de estados
 *     que não existem. Daí descer aos poucos e deixar os frames correr.
 *
 * Uso:  node scripts/shots.mjs [--mobile] [--at 0.35]
 */
// puppeteer-core está instalado no projecto Purmold; é reutilizado aqui em
// vez de duplicar ~300 MB de dependência só para tirar capturas de ecrã.
import puppeteer from '../../Purmold/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const OUT = process.env.SHOT_DIR || './.shots'
const URL = 'http://localhost:5177/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

const args = process.argv.slice(2)
const mobile = args.includes('--mobile')
const tag = args.includes('--tag') ? args[args.indexOf('--tag') + 1] : 'a'
const only = args.includes('--at') ? [parseFloat(args[args.indexOf('--at') + 1])] : null

const VIEWPORT = mobile
  ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
  : { width: 1512, height: 950, deviceScaleFactor: 1 }

/* Posições de captura em fracção da altura scrollável. */
const STOPS = only ?? [0, 0.09, 0.18, 0.28, 0.38, 0.48, 0.58, 0.68, 0.78, 0.88, 0.97]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  defaultViewport: VIEWPORT,
  args: ['--force-color-profile=srgb', '--hide-scrollbars', '--font-render-hinting=none'],
})

const page = await browser.newPage()
/* O Chrome headless anuncia `reduce` por omissão. Emular explicitamente é
   obrigatório para rever a versão animada — e `--reduce` permite rever a
   versão estática, que tem de ser uma página completa, não uma degradada. */
const reduce = args.includes('--reduce')
await page.emulateMediaFeatures([
  { name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' },
  { name: 'prefers-color-scheme', value: 'light' },
])

await mkdir(OUT, { recursive: true })
await page.goto(URL, { waitUntil: 'networkidle0', timeout: 60000 })
await page.evaluate(() => document.fonts.ready)
// Deixa o preloader completar e o ScrollTrigger assentar.
await sleep(Number(process.env.SHOT_WAIT ?? 3200))

const prefix = mobile ? 'm' : 'd'
let i = 0
for (const frac of STOPS) {
  const target = await page.evaluate(
    (f) => Math.round((document.body.scrollHeight - window.innerHeight) * f),
    frac,
  )

  // Scroll faseado: o Lenis interpola e os pins têm de ser atravessados.
  await page.evaluate(async (to) => {
    const cur = window.scrollY
    const steps = Math.max(1, Math.min(46, Math.round(Math.abs(to - cur) / 140)))
    for (let s = 1; s <= steps; s++) {
      const y = cur + ((to - cur) * s) / steps
      window.__lenis ? window.__lenis.scrollTo(y, { immediate: false, duration: 0.06 }) : window.scrollTo(0, y)
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    }
  }, target)
  await sleep(950)

  const name = `${prefix}-${tag}-${String(i).padStart(2, '0')}-${String(Math.round(frac * 100)).padStart(2, '0')}.png`
  await page.screenshot({ path: path.join(OUT, name) })
  console.log(' ', name, `y=${target}`)
  i++
}

const metrics = await page.evaluate(() => ({
  height: document.body.scrollHeight,
  vw: window.innerWidth,
  overflowX: document.documentElement.scrollWidth > window.innerWidth
    ? document.documentElement.scrollWidth - window.innerWidth
    : 0,
}))
console.log('\n  métricas:', JSON.stringify(metrics))

await browser.close()
