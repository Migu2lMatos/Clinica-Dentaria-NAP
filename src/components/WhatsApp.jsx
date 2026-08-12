import { clinic } from '../data/clinic'

/** Glifo do WhatsApp em traço único, para acompanhar o resto da iconografia. */
export function WhatsAppIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.2 20.8l1.24-4.5a8.3 8.3 0 1 1 3.1 3.03L3.2 20.8Z"
        stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"
      />
      <path
        d="M9.1 8.05c.2-.02.4-.02.58-.01.19.01.44-.7.7.54l.4.98c.07.16.05.35-.06.5l-.34.44a.4.4 0 0 0-.4.47 6.2 6.2 0 0 0 2.86 2.5c.18.07.38.02.5-.13l.43-.53c.12-.15.32-.2.5-.13l1.13.5c.24.1.38.34.35.6-.5.4-.2.86-.62 1.16-.5.36-1.17.5-1.9.28-1.3-.4-3-1.24-4.2-2.9-.9-1.24-1.2-2.3-1.24-3.13-.03-.62.24-1.16.6-1.5a.9.9 0 0 1 .31-.19Z"
        fill="currentColor"
      />
    </svg>
  )
}

/**
 * Botão de WhatsApp.
 *
 * Canal confirmado pelo cliente. Fica sempre ao lado do telefone e nunca
 * sozinho: quem prefere ligar continua a ter a chamada como acção primária,
 * e quem não gosta de telefonar deixa de ficar sem saída — que era o caso,
 * porque a clínica não tem marcação online.
 */
export default function WhatsAppButton({ variant = 'ghost', className = '' }) {
  return (
    <a
      className={`btn ${variant === 'ghost' ? 'btn--ghost' : ''} btn--wa ${className}`}
      href={clinic.whatsapp.href}
      target="_blank"
      rel="noreferrer"
    >
      <WhatsAppIcon />
      <span>{clinic.whatsapp.label}</span>
      <span className="btn__arrow" aria-hidden="true">↗</span>
    </a>
  )
}
