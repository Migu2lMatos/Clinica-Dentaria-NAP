/**
 * Pipeline de imagem — Clínica Dentária Dr. Nuno Alves Pereira
 *
 * As fotografias de origem são material real da clínica, mas foram captadas
 * em condições muito diferentes (uma fotografia profissional da fachada, três
 * registos de telemóvel do interior). Sem tratamento não formam uma linguagem
 * visual: os azulejos ciano do chão e as dominantes verdes da iluminação
 * fluorescente destroem qualquer paleta.
 *
 * Este script impõe uma grade única a todo o material:
 *   - recorte deliberado (não "encolher": escolher o enquadramento)
 *   - dessaturação selectiva do ciano + arrefecimento das sombras
 *   - luzes empurradas para o quente (papel/porcelana), sombras para o petróleo
 *   - saída responsive em AVIF + WebP, mais um LQIP em base64 para o blur-up
 *
 * Correr com:  npm run images
 */
import sharp from 'sharp'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const SRC = path.join(ROOT, 'Fotos')
const OUT = path.join(ROOT, 'public', 'media')

const WIDTHS = [640, 1024, 1600, 2200]

/* ------------------------------------------------------------------ *
 * A grade. Um único tratamento partilhado, com força variável.
 * `strength` 0 = original, 1 = tratamento completo.
 * ------------------------------------------------------------------ */
function grade(pipeline, { strength = 1, brightness = 1, warm = 1 } = {}) {
  return pipeline
    // 1. Arrefecer e dessaturar globalmente. O ciano dos azulejos cai muito,
    //    aproximando-se de um azul-petróleo que convive com a paleta.
    .modulate({
      brightness,
      saturation: 1 - 0.42 * strength,
    })
    // 2. Curva de contraste em S suave + basculamento de temperatura por canal.
    //    R sobe ligeiramente nas luzes (papel quente), B sobe nas sombras
    //    (petróleo), G fica quase neutro para não esverdear as peles.
    .linear(
      [1.0 + 0.06 * strength, 1.0 + 0.01 * strength, 1.0 - 0.05 * strength],
      [
        -4 * strength + 6 * warm * strength,
        -5 * strength + 2 * warm * strength,
        -1 * strength + 8 * strength,
      ],
    )
    // 3. Levantar ligeiramente os pretos: nada no site é #000, e as fotos
    //    também não devem ser. Dá o "film" e evita buracos no scroll escuro.
    .gamma(1.0 + 0.06 * strength)
}

/**
 * Duotone: mapeia a luminância para o eixo petróleo → porcelana da paleta.
 * `k` é a força — 0 deixa a cor original, 1 elimina-a por completo.
 * A 100% o rosto fica morto; a 65% integra-se no fundo navy e a pele
 * continua a ler-se como pele. É a diferença entre um retrato e uma lápide.
 */
const DUO_LO = [10, 46, 64]   // --petrol
const DUO_HI = [245, 242, 236] // --porcelain
function duotone(pipeline, k, saturation = 0.18) {
  const mult = [0, 1, 2].map((i) => 1 + ((DUO_HI[i] - DUO_LO[i]) / 255 - 1) * k)
  const off = [0, 1, 2].map((i) => DUO_LO[i] * k)
  return pipeline
    .modulate({ saturation, brightness: 1.04 })
    .linear(mult, off)
    .gamma(1.04)
}

/* ------------------------------------------------------------------ *
 * Definição de cada recorte. `extract` em coordenadas do original.
 * ------------------------------------------------------------------ */
const JOBS = [
  {
    // A peça-mãe. Fotografia profissional, simétrica, já quase perfeita.
    // Tratamento leve — só o suficiente para a trazer para a paleta.
    id: 'fachada',
    file: '769007297_1714036790726131_3179709056572055928_n.jpg',
    grade: { strength: 0.55, brightness: 1.02, warm: 1 },
    alt: 'Fachada da Clínica Dentária Dr. Nuno Alves Pereira na Rua Cândido dos Reis, em Carcavelos.',
  },
  {
    // Recorte apertado da porta em vidro fosco. Serve o hero em mobile,
    // onde o panorâmico 3:1 não tem qualquer presença.
    id: 'fachada-porta',
    file: '769007297_1714036790726131_3179709056572055928_n.jpg',
    extract: { left: 300, top: 0, width: 700, height: 540 },
    grade: { strength: 0.55, brightness: 1.02, warm: 1 },
    alt: 'Porta em vidro fosco da clínica, com o logótipo gravado.',
  },
  {
    // Corredor. A melhor das três fotos de interior: perspectiva, luz a cair,
    // paredes limpas. Recorta-se a cadeira solta do canto inferior esquerdo.
    id: 'corredor',
    file: 'rcfFuBaciSqilHgdsPr8WGo4W7lJmvF1uCtKQuRo.jpg',
    extract: { left: 180, top: 0, width: 2268, height: 3024 },
    grade: { strength: 1, brightness: 1.04, warm: 1 },
    alt: 'Corredor interior da clínica em direcção à sala de esterilização.',
  },
  {
    // Sala de espera. Tem o logótipo em espelho na porta — o que a torna
    // legível como "isto é mesmo aqui". Corta-se o topo escuro.
    id: 'espera',
    file: '7ZWgR5XW2fOi5RV4oYhEWgeLC9Tw6KEqIg1mHAvh.jpg',
    extract: { left: 60, top: 120, width: 1420, height: 1780 },
    grade: { strength: 1, brightness: 1.06, warm: 1 },
    alt: 'Sala de espera da clínica, com vista para a entrada.',
  },
  {
    // Gabinete. A foto mais fraca: bancada carregada, azulejo agressivo.
    // Recorte apertado no equipamento, subindo a base para deixar de fora a
    // maior parte do chão — o azulejo ciano é o que mais destoa da paleta.
    // Dessaturação levada ao máximo para o estofo azul não gritar.
    id: 'gabinete',
    file: 'hWZj0BUs978kiulv8DAhd7Ft8khEAPm16C7kAehn.jpg',
    extract: { left: 660, top: 110, width: 1150, height: 1080 },
    grade: { strength: 1.35, brightness: 1.06, warm: 1 },
    alt: 'Cadeira e equipamento no gabinete de tratamento.',
  },
  {
    /**
     * Retrato do director clínico.
     *
     * A origem é um avatar de 200×200 com o logótipo queimado por cima do
     * jaleco e cantos azuis fora do recorte circular. O enquadramento abaixo
     * é o maior rectângulo que cabe dentro do círculo sem apanhar nenhum dos
     * dois — sobram 108×131 px reais.
     *
     * Não há super-resolução aqui: ampliar 200 px para um retrato grande
     * daria uma mancha. A decisão é usá-lo à escala de uma foto de autor
     * (~110 px), onde os pixéis disponíveis chegam com folga, e deixar o
     * nome continuar a fazer o trabalho de retrato grande.
     *
     * Leva duotone em vez da gradação normal: a secção é de fundo petróleo
     * e uma fotografia a cores fica lá colada como uma foto tipo passe. A
     * 65% o retrato passa a pertencer ao campo escuro sem a pele morrer.
     *
     * Se a clínica fornecer o original em alta resolução, basta trocar o
     * ficheiro e alargar `widths`; o layout já acomoda.
     */
    id: 'retrato',
    file: '1747856589373.jpg',
    extract: { left: 46, top: 23, width: 108, height: 131 },
    duotone: 0.65,
    widths: [280, 420],
    sharpen: { sigma: 0.9, m1: 0.4, m2: 0.7 },
    alt: 'Dr. Nuno Alves Pereira, director clínico, na clínica em Carcavelos.',
  },
  {
    // Detalhe do candeeiro/instrumentos — recorte cirúrgico da mesma foto.
    // Usado pequeno, como pontuação.
    id: 'instrumentos',
    file: 'hWZj0BUs978kiulv8DAhd7Ft8khEAPm16C7kAehn.jpg',
    extract: { left: 980, top: 380, width: 620, height: 460 },
    grade: { strength: 1, brightness: 1.08, warm: 1 },
    alt: 'Detalhe dos instrumentos rotativos e do candeeiro do gabinete.',
  },
]

/* ------------------------------------------------------------------ */
async function run() {
  if (!existsSync(OUT)) await mkdir(OUT, { recursive: true })
  const manifest = {}

  for (const job of JOBS) {
    const input = path.join(SRC, job.file)
    if (!existsSync(input)) {
      console.warn(`  ! em falta: ${job.file}`)
      continue
    }

    const base = () => {
      let p = sharp(input).rotate()
      if (job.extract) p = p.extract(job.extract)
      p = job.duotone ? duotone(p, job.duotone) : grade(p, job.grade)
      // A nitidez é aplicada depois da gradação e é por trabalho: uma imagem
      // ampliada precisa de mais do que uma reduzida.
      return p.sharpen(job.sharpen ?? { sigma: 0.6 })
    }

    // metadata() de um pipeline devolve as dimensões da ORIGEM, não as do
    // recorte. Quando há extract, as dimensões reais são as do próprio extract.
    const srcMeta = await sharp(input).rotate().metadata()
    const meta = job.extract
      ? { width: job.extract.width, height: job.extract.height }
      : { width: srcMeta.width, height: srcMeta.height }
    const sources = {}

    // `job.widths` permite ampliação deliberada (só o retrato precisa disso).
    const widths = job.widths ?? WIDTHS.filter((w) => w <= meta.width * 1.15)
    const enlarge = Boolean(job.widths)

    for (const w of widths) {
      const name = `${job.id}-${w}`
      const resize = { width: w, withoutEnlargement: !enlarge, kernel: 'lanczos3' }
      await base().resize(resize)
        .avif({ quality: enlarge ? 70 : 58, effort: 6 })
        .toFile(path.join(OUT, `${name}.avif`))
      await base().resize(resize)
        .webp({ quality: enlarge ? 88 : 80 })
        .toFile(path.join(OUT, `${name}.webp`))
      sources[w] = name
    }

    // LQIP — 20px de largura, embutido em base64 no manifesto.
    const lqip = await base().resize({ width: 20 }).blur(1.2)
      .webp({ quality: 30 }).toBuffer()

    manifest[job.id] = {
      widths: Object.keys(sources).map(Number),
      aspect: +(meta.width / meta.height).toFixed(4),
      alt: job.alt,
      lqip: `data:image/webp;base64,${lqip.toString('base64')}`,
    }
    console.log(`  ✓ ${job.id.padEnd(16)} ${meta.width}×${meta.height} → ${Object.keys(sources).join(', ')}`)
  }

  /* -------------------------------------------------------------- *
   * Logótipo: o original é JPEG com fundo branco. Recortamos o disco
   * e tornamos o branco transparente para poder assentar em porcelana.
   * -------------------------------------------------------------- */
  const logoIn = path.join(SRC, 'Logo.jpg')
  if (existsSync(logoIn)) {
    const { data, info } = await sharp(logoIn).resize(512, 512)
      .ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const px = new Uint8ClampedArray(data)
    const cx = info.width / 2, cy = info.height / 2
    const r = info.width / 2 - 2
    for (let i = 0; i < px.length; i += 4) {
      const idx = i / 4
      const x = idx % info.width, y = Math.floor(idx / info.width)
      // fora do disco → transparente
      if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) { px[i + 3] = 0 }
    }
    await sharp(Buffer.from(px), { raw: { width: info.width, height: info.height, channels: 4 } })
      .png({ compressionLevel: 9 })
      .toFile(path.join(OUT, 'logo.png'))
    console.log('  ✓ logo.png (disco recortado, fora do círculo transparente)')

    /* ---------------------------------------------------------------- *
     * Favicons, a partir do logótipo real.
     *
     * O logótipo completo não serve a 16 px: o anel, o dente e duas linhas
     * de texto colapsam numa mancha cinzenta ilegível (verificado). Como
     * qualquer marca faz, o ícone pequeno usa só o símbolo — o dente, que é
     * o elemento gráfico do próprio logótipo — e o logótipo completo fica
     * para os tamanhos grandes, onde o texto se lê.
     * ---------------------------------------------------------------- */
    const PUB = path.join(ROOT, 'public')
    const disc = path.join(OUT, 'logo.png')

    // Símbolo: recorte no dente. Fundo branco (o interior do disco é branco),
    // full-bleed, porque um PNG transparente numa tab escura perde o traço.
    for (const size of [16, 32, 48]) {
      await sharp(disc)
        .extract({ left: 182, top: 90, width: 158, height: 158 })
        .resize(size, size, { kernel: 'lanczos3' })
        .flatten({ background: '#ffffff' })
        .png()
        .toFile(path.join(PUB, `favicon-${size}.png`))
    }

    // Logótipo completo, centrado num quadrado branco com margem. O iOS não
    // respeita transparência no apple-touch-icon — compõe sobre preto — daí
    // achatar sempre em branco.
    for (const [size, name] of [[180, 'apple-touch-icon.png'], [192, 'icon-192.png'], [512, 'icon-512.png']]) {
      const inner = Math.round(size * 0.88)
      const pad = Math.round((size - inner) / 2)
      const mark = await sharp(disc).resize(inner, inner, { kernel: 'lanczos3' }).png().toBuffer()
      await sharp({
        create: { width: size, height: size, channels: 3, background: '#ffffff' },
      })
        .composite([{ input: mark, top: pad, left: pad }])
        .png()
        .toFile(path.join(PUB, name))
    }
    console.log('  ✓ favicons (símbolo a 16/32/48, logótipo completo a 180/192/512)')
  }

  await writeFile(
    path.join(ROOT, 'src', 'data', 'media.json'),
    JSON.stringify(manifest, null, 2) + '\n',
  )
  console.log(`\n  manifesto → src/data/media.json (${Object.keys(manifest).length} imagens)`)
}

run().catch((e) => { console.error(e); process.exit(1) })
