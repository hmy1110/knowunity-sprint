import type { ButtonHTMLAttributes, ReactNode } from 'react'
import shared from './shared.module.css'

export type CtaTone = 'primary' | 'win' | 'quiet'

interface CtaButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `win` is the green Continue, `quiet` is text only. Never translucent. */
  tone?: CtaTone
  /** Shown after the label. */
  icon?: ReactNode
}

/** Figma: `ctaButton V2`. */
export function CtaButton({ tone = 'primary', icon, type = 'button', className = '', children, ...rest }: CtaButtonProps) {
  return (
    <button type={type} className={`${shared.display} ${shared.cta} ${className}`} data-tone={tone} {...rest}>
      {children}
      {icon && (
        <span className={shared.ctaIcon} aria-hidden>
          {icon}
        </span>
      )}
    </button>
  )
}
