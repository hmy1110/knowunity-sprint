'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AppBar } from '@/components/AppBar/AppBar'
import { ArrowLeftIcon } from '@/components/shared/icons'
import { StatusBar } from '@/components/StatusBar/StatusBar'
import { KnowiePeek } from '../_shared/KnowiePeek'
import { isRefused, MIC_OFF, MIC_UNHEARD, requestMicStream } from '../_shared/mic'
import shared from '../_shared/shared.module.css'
import s from './primer.module.css'

// Primer V2: a visual redesign of `/primer` on its own route. Same two states,
// copy and destinations as V1; the V2 loop never leaves `/v2`. What it builds
// inline or changes is in component-gaps.md, "Primer V2".

type Access = 'unasked' | 'denied' | 'stillDenied' | 'unheard'

const TITLE: Record<Access, string> = {
  unasked: 'Explain it to Knowie',
  denied: MIC_OFF,
  // [gap:v2-primer-still-off]
  stillDenied: 'Microphone access is still off',
  unheard: MIC_UNHEARD,
}

// The three row icons are V1's, Figma's own exported vectors.
function MicIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <path
        d="M4.16663 8.3335V10.0002C4.16663 11.5473 4.78121 13.031 5.87517 14.125C6.96913 15.2189 8.45286 15.8335 9.99996 15.8335C11.5471 15.8335 13.0308 15.2189 14.1247 14.125C15.2187 13.031 15.8333 11.5473 15.8333 10.0002V8.3335M9.99996 15.8335V19.1668M6.66663 19.1668H13.3333M9.99996 0.833496C9.33692 0.833496 8.70103 1.09689 8.23219 1.56573C7.76335 2.03457 7.49996 2.67045 7.49996 3.3335V10.0002C7.49996 10.6632 7.76335 11.2991 8.23219 11.7679C8.70103 12.2368 9.33692 12.5002 9.99996 12.5002C10.663 12.5002 11.2989 12.2368 11.7677 11.7679C12.2366 11.2991 12.5 10.6632 12.5 10.0002V3.3335C12.5 2.67045 12.2366 2.03457 11.7677 1.56573C11.2989 1.09689 10.663 0.833496 9.99996 0.833496Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <path
        d="M1.66667 10C1.66667 5.39763 5.39763 1.66667 10 1.66667C10.4602 1.66667 10.8333 2.03976 10.8333 2.5C10.8333 2.96024 10.4602 3.33333 10 3.33333C6.3181 3.33333 3.33333 6.3181 3.33333 10C3.33333 10.8882 3.507 11.7338 3.8208 12.5065C3.87427 12.6382 3.94368 12.8032 3.97786 12.9557C4.00598 13.0812 4.01852 13.1909 4.01855 13.3195C4.01857 13.4743 3.98976 13.6314 3.96973 13.7516L3.514 16.4852L6.24837 16.0303C6.36853 16.0102 6.52571 15.9814 6.6805 15.9814C6.74482 15.9815 6.8044 15.9846 6.86361 15.9912L7.04427 16.0221L7.16064 16.0531C7.27738 16.0897 7.39477 16.1391 7.49349 16.1792C8.26622 16.493 9.11176 16.6667 10 16.6667C13.6819 16.6667 16.6667 13.6819 16.6667 10C16.6667 9.53976 17.0398 9.16667 17.5 9.16667C17.9602 9.16667 18.3333 9.53976 18.3333 10C18.3333 14.6024 14.6024 18.3333 10 18.3333C8.89309 18.3333 7.8346 18.1171 6.86605 17.7238C6.77883 17.6884 6.72834 17.6678 6.69108 17.6538C6.68612 17.6519 6.68159 17.6502 6.67806 17.6489C6.67726 17.649 6.67649 17.6496 6.67562 17.6497C6.64487 17.6539 6.60255 17.6608 6.52262 17.6742L3.55794 18.1689C3.41823 18.1922 3.25797 18.2196 3.12012 18.23C2.9783 18.2407 2.75226 18.2444 2.51383 18.1421C2.21925 18.0157 1.98432 17.7807 1.85791 17.4862C1.75564 17.2477 1.75931 17.0217 1.77002 16.8799C1.78043 16.742 1.80777 16.5818 1.83105 16.4421L2.32585 13.4774C2.33917 13.3974 2.34609 13.3551 2.35026 13.3244C2.35045 13.323 2.3501 13.3216 2.35026 13.3203C2.34911 13.3171 2.34776 13.3131 2.34619 13.3089C2.33219 13.2717 2.31163 13.2212 2.2762 13.134C1.88286 12.1654 1.66667 11.1069 1.66667 10ZM15 0.833333C15.3156 0.833333 15.6043 1.01163 15.7454 1.29395L16.2606 2.3234C16.4959 2.79402 16.5673 2.92976 16.6545 3.04281C16.7419 3.15622 16.8438 3.25812 16.9572 3.34554C17.0702 3.43265 17.206 3.50411 17.6766 3.73942L18.7061 4.25456C18.9884 4.39572 19.1667 4.68436 19.1667 5C19.1667 5.31564 18.9884 5.60428 18.7061 5.74544L17.6766 6.26058C17.206 6.49589 17.0702 6.56735 16.9572 6.65446C16.8438 6.74188 16.7419 6.84378 16.6545 6.95719C16.5673 7.07024 16.4959 7.20597 16.2606 7.67659L15.7454 8.70605C15.6043 8.98837 15.3156 9.16667 15 9.16667C14.6844 9.16667 14.3957 8.98837 14.2546 8.70605L13.7394 7.67659C13.5041 7.20598 13.4327 7.07024 13.3455 6.95719C13.2581 6.84378 13.1562 6.74188 13.0428 6.65446C12.9298 6.56735 12.794 6.49589 12.3234 6.26058L11.2939 5.74544C11.0116 5.60428 10.8333 5.31564 10.8333 5C10.8333 4.68436 11.0116 4.39572 11.2939 4.25456L12.3234 3.73942C12.794 3.50411 12.9298 3.43265 13.0428 3.34554C13.1562 3.25812 13.2581 3.15622 13.3455 3.04281C13.4327 2.92976 13.5041 2.79402 13.7394 2.3234L14.2546 1.29395L14.314 1.19303C14.4681 0.969729 14.7238 0.833333 15 0.833333ZM15 3.51807C14.8922 3.72184 14.7905 3.89869 14.6655 4.06087C14.4908 4.28753 14.2875 4.49078 14.0609 4.66553C13.8987 4.79054 13.7218 4.89223 13.5181 5C13.7218 5.10777 13.8987 5.20946 14.0609 5.33447C14.2875 5.50922 14.4908 5.71247 14.6655 5.93913C14.7904 6.10114 14.8924 6.27762 15 6.48112C15.1076 6.27762 15.2096 6.10114 15.3345 5.93913C15.5092 5.71247 15.7125 5.50922 15.9391 5.33447C16.1011 5.20959 16.2776 5.10765 16.4811 5C16.2776 4.89235 16.1011 4.79041 15.9391 4.66553C15.7125 4.49078 15.5092 4.28753 15.3345 4.06087C15.2095 3.89869 15.1078 3.72184 15 3.51807Z"
        fill="currentColor"
      />
    </svg>
  )
}

function AwardIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <path
        d="M6.84163 11.5752L5.83329 19.1668L9.99996 16.6668L14.1666 19.1668L13.1583 11.5668M15.8333 6.66683C15.8333 9.88849 13.2216 12.5002 9.99996 12.5002C6.7783 12.5002 4.16663 9.88849 4.16663 6.66683C4.16663 3.44517 6.7783 0.833496 9.99996 0.833496C13.2216 0.833496 15.8333 3.44517 15.8333 6.66683Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// Session V2's microphone with a slash. [gap:v2-primer-mic-off]
function MicOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" style={{ width: '100%', height: '100%' }}>
      <path d="M8.6 8.6V11a3.4 3.4 0 0 0 5.2 2.9M15.4 10.4V5.4a3.4 3.4 0 0 0-6.3-1.8M5 10.6v.6a7 7 0 0 0 10.8 5.9M19 10.6v.6c0 .9-.2 1.8-.5 2.6M12 18.4V22M8.8 22h6.4M3.4 3.4l17.2 17.2" />
    </svg>
  )
}

const POINTS = [
  { tone: 'brand', icon: <MicIcon />, text: 'Explain 4 topics from section 1' },
  { tone: 'magenta', icon: <ChatIcon />, text: 'Stuck? Knowie guides you' },
  { tone: 'pro', icon: <AwardIcon />, text: 'Explaining out loud helps you score up to 20% higher on exams' },
]

export default function PrimerV2() {
  const router = useRouter()
  const [access, setAccess] = useState<Access>('unasked')
  const [isAsking, setIsAsking] = useState(false)
  const [tries, setTries] = useState(0)
  const asking = useRef(false)
  const isDenied = access !== 'unasked'

  async function requestMic() {
    if (asking.current) return
    asking.current = true
    setIsAsking(true)
    try {
      const stream = await requestMicStream()
      // Only the permission is needed here; Session opens its own stream.
      stream.getTracks().forEach((track) => track.stop())
      router.push('/v2/session')
    } catch (error) {
      const wasRefused = access === 'denied' || access === 'stillDenied'
      setAccess(!isRefused(error) ? 'unheard' : wasRefused ? 'stillDenied' : 'denied')
      setTries((n) => n + 1)
      setIsAsking(false)
      asking.current = false
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center" style={{ background: 'var(--semantic-color-background-page)' }}>
      <div className={s.frame}>
        <StatusBar />
        <AppBar variant="leftIconButtonOnly" leftIcon={<ArrowLeftIcon />} leftLabel="Back" onLeftClick={() => router.push('/v2')} />

        <main className={s.main}>
          <h1 key={tries} className={`${shared.display} ${s.title}`} role={isDenied ? 'alert' : undefined}>
            {TITLE[access]}
          </h1>

          <div className={s.hero}>
            {/* A new key replays the head tilt each time access is refused. */}
            <KnowiePeek key={tries} size="L" pose={isAsking ? 'approving' : isDenied ? 'confused' : 'standby'} act={isDenied && !isAsking ? 'tilt' : 'breathe'} blinks={!isDenied && !isAsking} />
          </div>

          <section className={s.sheet} data-denied={isDenied}>
            {isDenied ? (
              <div className={s.point} data-tone="off">
                <span className={s.disc} aria-hidden>
                  <span className={s.icon}>
                    <MicOffIcon />
                  </span>
                </span>
                <p className={s.text}>
                  {access === 'unheard'
                    ? 'Check which microphone is selected, or keep going with text.'
                    : 'One tap in Settings, and you\'re back to speaking. Nothing else changes.'}
                </p>
              </div>
            ) : (
              <ul className={s.points}>
                {POINTS.map((point) => (
                  <li key={point.tone} className={s.point} data-tone={point.tone}>
                    <span className={s.disc} aria-hidden>
                      <span className={s.icon}>{point.icon}</span>
                    </span>
                    <span className={s.text}>{point.text}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className={s.actions}>
              <button type="button" className={`${shared.display} ${shared.cta}`} onClick={requestMic}>
                {access === 'unheard' ? 'Try again' : isDenied ? 'Turn on my microphone' : 'Start learning'}
              </button>
              <button type="button" className={`${shared.display} ${shared.cta}`} data-tone="quiet" onClick={() => router.push('/v2/session?entry=text')}>
                {isDenied ? 'Continue with text' : 'I can’t talk right now'}
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
