'use client'

import { Suspense, useEffect, useRef } from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { AppBar } from '@/components/AppBar/AppBar'
import { StatusBar } from '@/components/StatusBar/StatusBar'
import { TERMS, recalledTerms, resetStore, studyPlanState, useMounted, useRecallStore, type StudyPlanState } from '@/lib/recall-session'
import { KnowiePeek, type KnowiePose } from './_shared/KnowiePeek'
import shared from './_shared/shared.module.css'
import { AiQuizIcon, ChevronDownIcon, FireIcon, KebabIcon, NavAiQuizIcon, NavChatIcon, NavSearchIcon, NavTargetIcon, PaletteIcon, RedoIcon } from './homeIcons'
import s from './home.module.css'

// Home V2 (the study plan): a visual redesign of `/` on its own route. Same
// three states, labels and record as V1. The recall card is the subject of the
// screen now: Knowie peeks over it exactly as in Session and Summary V2.
// The kebab, the topic nodes, the subject chevron and the tab bar are the host
// app's chrome, drawn but not controls, as in V1. See component-gaps.md,
// "Home V2".

const POSE: Record<StudyPlanState, KnowiePose> = { notStarted: 'standby', inProgress: 'approving', finish: 'giggling' }
const isState = (value: string | null): value is StudyPlanState => value === 'notStarted' || value === 'inProgress' || value === 'finish'

function Section({ label }: { label: string }) {
  return <h2 className={s.section}>{label}</h2>
}

function Topic({ label, isLocked = false, offset }: { label: string; isLocked?: boolean; offset: string }) {
  return (
    <div className={s.topic} data-locked={isLocked} style={{ marginLeft: offset }}>
      <span className={s.disc} aria-hidden>
        <span className={s.discIcon}>
          <AiQuizIcon />
        </span>
      </span>
      <span className={s.topicLabel}>{label}</span>
    </div>
  )
}

function HomeV2() {
  const router = useRouter()
  const store = useRecallStore()
  const stateParam = useSearchParams().get('state')
  const state = isState(stateParam) ? stateParam : studyPlanState(store)
  const isFinished = state === 'finish'
  // Opened by URL with nothing recorded, the progress shows 1 of 4, as in V1.
  const recalled = isFinished ? TERMS.length : Math.min(Math.max(recalledTerms(store).length, 1), TERMS.length - 1)
  // Closed early: nothing has been missed yet, so there is nothing to "review".
  const closedEarly = store.results.some((r) => r !== null) && !store.firstRunDone

  useEffect(() => {
    if (stateParam === 'notStarted') resetStore()
  }, [stateParam])

  // On a phone too short to show the whole card, open scrolled to its button
  // (32px clear of the fade above the tab bar).
  const scrollRef = useRef<HTMLElement>(null)
  const cardRef = useRef<HTMLElement>(null)
  useEffect(() => {
    let isGone = false
    const reveal = () => {
      const scroll = scrollRef.current
      const card = cardRef.current
      if (isGone || !scroll || !card) return
      const hidden = card.getBoundingClientRect().bottom + 32 - scroll.getBoundingClientRect().bottom
      if (hidden > 0) scroll.scrollTop += hidden
    }
    // The layout read starts the font load; the title is taller until it lands.
    cardRef.current?.getBoundingClientRect()
    void document.fonts.ready.then(reveal)
    return () => {
      isGone = true
    }
  }, [])

  const action = {
    notStarted: { label: 'Speak', href: '/v2/primer' },
    inProgress: { label: closedEarly ? 'Continue' : 'Review', href: '/v2/session?review=1' },
    finish: { label: 'Redo', href: '/v2/session' },
  }[state]

  return (
    <div className="flex min-h-dvh items-center justify-center" style={{ background: 'var(--semantic-color-background-page)' }}>
      <div className={s.frame}>
        <StatusBar />
        <AppBar variant="rightIconButtonOnly" rightIcon={<KebabIcon />} rightDecorative>
          <span className={s.subjectIcon} aria-hidden>
            <PaletteIcon />
          </span>
        </AppBar>

        <main ref={scrollRef} className={s.scroll}>
          <h1 className={`${shared.display} ${s.title}`}>
            Art &amp; Design
            <span className={s.chevron} aria-hidden>
              <ChevronDownIcon />
            </span>
          </h1>
          <p className={s.meta}>
            <span>In 1 day</span>
            <span className={s.metaDot} aria-hidden />
            <span>Grade Goal: A</span>
          </p>

          <Section label="Section 1: Finding Ideas" />
          <Topic label="Finding Ideas" offset="var(--size-space-2400)" />
          <Topic label="Choosing Subjects" offset="var(--size-space-1200)" />

          <KnowiePeek pose={POSE[state]} blinks={!isFinished} />
          <section ref={cardRef} className={s.card} aria-labelledby="recall-title">
            <h2 id="recall-title" className={`${shared.display} ${s.cardTitle}`}>
              Explain it to Knowie
            </h2>
            <p className={s.boost}>
              <span className={s.boostIcon} aria-hidden>
                <FireIcon />
              </span>
              +20% exam score
            </p>
            {state !== 'notStarted' && (
              <div className={s.progress} data-done={isFinished}>
                <span className={s.segments} aria-hidden>
                  {TERMS.map((term, i) => (
                    <span key={term.name} className={s.segment} data-on={i < recalled} />
                  ))}
                </span>
                <span className={s.count}>
                  {recalled} of {TERMS.length}
                </span>
              </div>
            )}
            <button type="button" className={`${shared.display} ${shared.cta} ${s.action}`} data-tone={isFinished ? 'quiet' : undefined} onClick={() => router.push(action.href)}>
              {action.label}
              {isFinished && (
                <span className={shared.ctaIcon} aria-hidden>
                  <RedoIcon />
                </span>
              )}
            </button>
          </section>

          <Section label="Section 2: Mixed Media" />
          <Topic label="Artwork Planning" isLocked offset="var(--size-space-2400)" />
        </main>

        <div className={s.tabs} aria-hidden>
          <div className={s.tabRow}>
            <span className={s.tab}>
              <NavChatIcon />
            </span>
            <span className={s.tab}>
              <NavSearchIcon />
            </span>
            <span className={s.tab} data-on="true">
              <NavTargetIcon />
            </span>
            <span className={s.tab}>
              <NavAiQuizIcon />
            </span>
            <span className={s.avatar}>
              <Image src="/images/avatar-placeholder.png" alt="" fill sizes="24px" /* [gap:v2-home-inline] */ style={{ objectFit: 'cover' }} />
            </span>
          </div>
          <span className={s.homeBar} />
        </div>
      </div>
    </div>
  )
}

export default function Page() {
  // The state comes from the session recorded in sessionStorage.
  const mounted = useMounted()
  return <Suspense fallback={null}>{mounted ? <HomeV2 /> : null}</Suspense>
}
