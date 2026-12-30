import type { ReactNode, Ref } from 'react'
import { CHECK, HINT_MARK } from './icons'
import shared from './shared.module.css'
import s from './ResultSheet.module.css'

export type ResultTone = 'win' | 'hint' | 'plain'
const TITLE: Record<ResultTone, string> = { win: 'Nice!', hint: 'Not quite yet.', plain: 'Here’s the answer.' }

interface ResultSheetProps {
  /** `win` Recalled, `hint` Hinted, `plain` Revealed. Sets the title too. */
  tone: ResultTone
  eyebrow?: string
  message: string
  /** Shows "+n XP" beside the title. */
  xp?: number
  titleRef?: Ref<HTMLHeadingElement>
  /** The sheet's buttons. */
  children: ReactNode
}

/** Sits on the bottom edge of the nearest positioned ancestor. */
export function ResultSheet({ tone, eyebrow, message, xp, titleRef, children }: ResultSheetProps) {
  return (
    <section className={s.sheet} data-tone={tone} aria-labelledby="result-title">
      <div className={s.sheetHead}>
        {tone !== 'plain' && <span className={s.badge}>{tone === 'win' ? CHECK : HINT_MARK}</span>}
        <h2 id="result-title" ref={titleRef} tabIndex={-1} className={`${shared.display} ${s.sheetTitle}`}>
          {TITLE[tone]}
        </h2>
        {xp !== undefined && <span className={`${shared.display} ${s.xp}`}>+{xp} XP</span>}
      </div>
      <div>
        {eyebrow && <p className={s.eyebrow}>{eyebrow}</p>}
        <p className={s.message}>{message}</p>
      </div>
      {children}
    </section>
  )
}
