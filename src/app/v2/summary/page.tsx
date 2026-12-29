'use client'

import { Suspense, type CSSProperties, type ReactNode } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AppBar } from '@/components/AppBar/AppBar'
import { ArrowLeftIcon } from '@/components/shared/icons'
import { StatusBar } from '@/components/StatusBar/StatusBar'
import { REVIEW_RECALLED_TITLE } from '@/components/TermResultList/TermResultList'
import {
  PERCENT_LABEL_FIRST_RUN,
  PERCENT_LABEL_REVIEW,
  SAMPLE_RESULTS,
  STATUS_NOTE,
  TERMS,
  XP_PER_RECALLED,
  paceLabel,
  summaryHeadline,
  useMounted,
  useRecallStore,
  type Status,
} from '@/lib/recall-session'
import { KnowiePeek, type KnowieAct, type KnowiePose } from '../_shared/KnowiePeek'
import shared from '../_shared/shared.module.css'
import { BlazingIcon, LightningIcon, ScoreIcon } from './statIcons'
import s from './summary.module.css'

// Summary V2: a visual redesign of `/summary` on its own route. Every number
// and word comes from the same record and the same rules as V1; only what the
// screen looks like is new. V1 told the result five times (percent, bar,
// legend, table, explanations). Here it is told twice: the score up top, then
// one card per status holding its terms. See component-gaps.md, "Summary V2".

const DEFAULT_REVIEW_TERMS = [1, 2, 3]
// Good to bad, the same order V1's table uses.
const STATUS_ORDER: Status[] = ['Recalled', 'Hinted', 'Revealed', 'Skipped']
// The titles V1's TermResultList derives from the status.
const GROUP_TITLE: Record<Status, string> = {
  Recalled: 'Recalled on your own',
  Hinted: 'Needed a hint',
  Revealed: 'Revealed',
  Skipped: 'Skipped',
}

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden width="100%" height="100%">
    {children}
  </svg>
)
const STATUS_ICON: Record<Status, ReactNode> = {
  Recalled: svg(<path d="M5 12.6l4.6 4.6L19.4 7" strokeWidth="3.2" />),
  Hinted: svg(<path d="M12 5.5v8M12 18.4v.1" strokeWidth="3.4" />),
  Revealed: svg(
    <>
      <path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z" />
      <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
    </>,
  ),
  Skipped: svg(<path d="M6 6.2v11.6L15 12zM18.6 6v12" />),
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties

function moodFor(recalled: number, total: number): { pose: KnowiePose; act: KnowieAct } {
  if (recalled === total) return { pose: 'giggling', act: 'hop' }
  if (recalled === 0) return { pose: 'standby', act: 'breathe' }
  return { pose: recalled * 2 > total ? 'excited' : 'approving', act: 'breathe' }
}

function SummaryV2() {
  const router = useRouter()
  const store = useRecallStore()
  const variant = useSearchParams().get('variant')
  const isReview = variant === 'review' || variant === 'all-recalled'

  // Which terms, and how each ended. Same rules as V1, cold samples included.
  const hasRecord = isReview ? store.lastReview.length > 0 : store.results.some((r) => r !== null)
  const termIds = !isReview ? TERMS.map((_, i) => i) : hasRecord ? store.lastReview : DEFAULT_REVIEW_TERMS
  const statusOf = (id: number): Status => {
    if (!hasRecord) return isReview ? 'Recalled' : SAMPLE_RESULTS[id]
    return (isReview ? store.reviewResults : store.results)[id] ?? 'Skipped'
  }
  const statuses = termIds.map(statusOf)
  const total = termIds.length
  const recalled = statuses.filter((status) => status === 'Recalled').length
  const isPerfect = recalled === total
  const percent = Math.round((recalled / total) * 100)
  const groups = STATUS_ORDER.map((status) => ({ status, ids: termIds.filter((id) => statusOf(id) === status) })).filter((g) => g.ids.length > 0)
  const continueHref = hasRecord ? '/v2' : isReview ? '/v2?state=finish' : '/v2?state=inProgress'

  const stats = [
    { label: 'XP', value: String(XP_PER_RECALLED * recalled), tone: 'blue', icon: <LightningIcon /> },
    { label: 'SCORE', value: `${recalled}/${total}`, tone: 'green', icon: <ScoreIcon /> },
    { label: 'BLAZING', value: paceLabel(statuses, isReview), tone: 'brand', icon: <BlazingIcon /> },
  ]

  return (
    <div className="flex min-h-dvh items-center justify-center" style={{ background: 'var(--semantic-color-background-page)' }}>
      <div className={s.frame} data-perfect={isPerfect}>
        <StatusBar />
        <AppBar variant="leftIconButtonOnly" leftIcon={<ArrowLeftIcon />} leftLabel="Back" onLeftClick={() => router.push('/v2')} />

        <main className={s.scroll}>
          <KnowiePeek {...moodFor(recalled, total)} blinks={!isPerfect} burst={isPerfect} />
          <section className={s.hero}>
            <h1 className={`${shared.display} ${s.headline}`}>{summaryHeadline(recalled, total)}</h1>
            <p className={s.percent}>
              {percent}% {isReview ? PERCENT_LABEL_REVIEW : PERCENT_LABEL_FIRST_RUN}
            </p>
            <dl className={s.stats}>
              {stats.map((stat, i) => (
                <div key={stat.label} className={s.stat} data-tone={stat.tone} style={delay(260 + i * 110)}>
                  <dt className={s.statLabel}>{stat.label}</dt>
                  <dd className={s.statBody}>
                    <span className={s.statIcon} aria-hidden>
                      {stat.icon}
                    </span>
                    <span className={`${shared.display} ${s.statValue}`}>{stat.value}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {groups.map(({ status, ids }, i) => (
            <section key={status} className={s.group} data-status={status} style={delay(560 + i * 90)}>
              <h2 className={`${shared.display} ${s.groupTitle}`}>
                <span className={s.groupIcon}>{STATUS_ICON[status]}</span>
                {isReview && status === 'Recalled' ? REVIEW_RECALLED_TITLE : GROUP_TITLE[status]}
              </h2>
              <ul className={s.rows}>
                {ids.map((id) => (
                  <li key={id} className={s.row}>
                    <p className={s.term}>{TERMS[id].name}</p>
                    <p className={s.meaning}>{capitalize(TERMS[id].reflection)}</p>
                    {STATUS_NOTE[status] && <p className={s.note}>{STATUS_NOTE[status]}</p>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </main>

        <div className={s.actions}>
          {!isPerfect && (
            <button type="button" className={`${shared.display} ${shared.cta}`} onClick={() => router.push('/v2/session?review=1')}>
              Review what you missed
            </button>
          )}
          <button type="button" className={`${shared.display} ${shared.cta}`} data-tone={isPerfect ? 'win' : 'quiet'} onClick={() => router.push(continueHref)}>
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Page() {
  // Reads the recorded session from sessionStorage, so it renders once mounted.
  const mounted = useMounted()
  return <Suspense fallback={null}>{mounted ? <SummaryV2 /> : null}</Suspense>
}
