import type { CSSProperties, ReactNode } from 'react'
import shared from './shared.module.css'
import s from './StatBox.module.css'

interface StatBoxProps {
  label: string
  value: string
  tone: 'blue' | 'green' | 'brand'
  icon: ReactNode
  /** Milliseconds before it pops in. */
  delay?: number
}

/** Figma: `statBox V2`. Goes inside a `<dl>`. */
export function StatBox({ label, value, tone, icon, delay = 0 }: StatBoxProps) {
  return (
    <div className={s.stat} data-tone={tone} style={{ '--delay': `${delay}ms` } as CSSProperties}>
      <dt className={s.statLabel}>{label}</dt>
      <dd className={s.statBody}>
        <span className={s.statIcon} aria-hidden>
          {icon}
        </span>
        <span className={`${shared.display} ${s.statValue}`}>{value}</span>
      </dd>
    </div>
  )
}
