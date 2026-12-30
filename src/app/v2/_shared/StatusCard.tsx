import type { CSSProperties, ReactNode } from 'react'
import type { Status } from '@/lib/recall-session'
import { CHECK, EYE, HINT_MARK, SKIP } from './icons'
import shared from './shared.module.css'
import s from './StatusCard.module.css'

const ICON: Record<Status, ReactNode> = { Recalled: CHECK, Hinted: HINT_MARK, Revealed: EYE, Skipped: SKIP }

interface StatusCardProps {
  status: Status
  title: string
  terms: { name: string; meaning: string }[]
  /** One line under every term, such as what to do next. */
  note?: string
  /** Milliseconds before it rises in. */
  delay?: number
  className?: string
}

/** Figma: `statusCard V2`. One per status, holding its terms. */
export function StatusCard({ status, title, terms, note, delay = 0, className = '' }: StatusCardProps) {
  return (
    <section className={`${s.group} ${className}`} data-status={status} style={{ '--delay': `${delay}ms` } as CSSProperties}>
      <h2 className={`${shared.display} ${s.groupTitle}`}>
        <span className={s.groupIcon}>{ICON[status]}</span>
        {title}
      </h2>
      <ul className={s.rows}>
        {terms.map((term) => (
          <li key={term.name} className={s.row}>
            <p className={s.term}>{term.name}</p>
            <p className={s.meaning}>{term.meaning}</p>
            {note && <p className={s.note}>{note}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
