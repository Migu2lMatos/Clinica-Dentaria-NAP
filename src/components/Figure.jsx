import { useRef, useState, useEffect } from 'react'
import media from '../data/media.json'

/**
 * Imagem responsive com AVIF → WebP, LQIP embutido e fade de entrada.
 *
 * O manifesto (`src/data/media.json`) é gerado por `npm run images` e traz as
 * larguras disponíveis, o rácio real pós-recorte e um LQIP em base64. O rácio
 * vem do manifesto em vez de ser codificado à mão: elimina o salto de layout
 * e evita que um recorte alterado no pipeline parta o CSS silenciosamente.
 */
export default function Figure({
  id,
  sizes = '100vw',
  className = '',
  alt,
  priority = false,
  ratio,
  /** Preenche o contentor em vez de impor o rácio nativo. Necessário sempre
   *  que a altura é decidida pelo layout (hero, faixa horizontal): sem isto
   *  o aspect-ratio inline luta com `height:100%` e a caixa transborda. */
  fill = false,
  objectPosition,
  ...rest
}) {
  const entry = media[id]
  const imgRef = useRef(null)
  const [loaded, setLoaded] = useState(false)

  // Uma imagem em cache pode já estar completa antes de o onLoad disparar.
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true)
  }, [])

  if (!entry) {
    console.warn(`[Figure] "${id}" não existe no manifesto de media.`)
    return null
  }

  const srcSet = (ext) =>
    entry.widths.map((w) => `/media/${id}-${w}.${ext} ${w}w`).join(', ')
  const largest = entry.widths[entry.widths.length - 1]

  return (
    <div
      className={`fig ${fill ? 'fig--fill' : ''} ${className}`}
      style={fill ? undefined : { aspectRatio: ratio ?? entry.aspect }}
      {...rest}
    >
      <img className="fig__lqip" src={entry.lqip} alt="" aria-hidden="true" />
      {/* Nota: `fetchpriority` vai em minúsculas — o React 18 não conhece a
          prop camelCase e descartá-la-ia com um aviso. */}
      <picture>
        <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
        <source type="image/webp" srcSet={srcSet('webp')} sizes={sizes} />
        <img
          ref={imgRef}
          src={`/media/${id}-${largest}.webp`}
          alt={alt ?? entry.alt}
          width={largest}
          height={Math.round(largest / entry.aspect)}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchpriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          className={loaded ? 'is-loaded' : ''}
          style={objectPosition ? { objectPosition } : undefined}
        />
      </picture>
    </div>
  )
}
