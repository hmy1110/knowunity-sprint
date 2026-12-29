'use client'

import { Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AppBar } from '@/components/AppBar/AppBar'
import { Button } from '@/components/Button/Button'
import { ButtonIcon } from '@/components/ButtonIcon/ButtonIcon'
import { InlineAlert } from '@/components/InlineAlert/InlineAlert'
import { ProgressIndicator, type ProgressIndicatorProgress } from '@/components/ProgressIndicator/ProgressIndicator'
import { StatusBar } from '@/components/StatusBar/StatusBar'
import { Steps } from '@/components/Steps/Steps'
import { REVIEW_RECALLED_TITLE } from '@/components/TermResultList/TermResultList'
import {
  TERMS,
  XP_PER_RECALLED,
  finishFirstRun,
  missedTerms,
  readStore,
  recordInputMode,
  recordResult,
  recordReviewResult,
  resetStore,
  startReview,
  useMounted,
  type Status,
} from '@/lib/recall-session'
import { KnowiePeek, type KnowieAct, type KnowiePose as Pose } from '../_shared/KnowiePeek'
import shared from '../_shared/shared.module.css'
import { isRefused, MIC_OFF, MIC_UNHEARD, openMic, wavFallback } from '../_shared/mic'
import s from './session.module.css'

// Session V2: a visual redesign of `/session` on its own route, so the two can
// be compared (Mia, 2026-12-28). Same rules as V1: outcomes are scripted by
// term number, voice in and text out, stop and send are both explicit. A
// review run (`?review=1`, from Summary's "Review what you missed") covers the
// terms not yet recalled, and a normal attempt in it is Recalled.
// What this page adds that the design system has no component for is listed in
// component-gaps.md, "Session V2".

type Phase = 'idle' | 'recording' | 'ready' | 'processing' | 'result'
type Result = 'Recalled' | 'Hinted' | 'HintedRecalled' | 'Revealed'

const HINT = 'Think about the very first step, before you start narrowing down to your favourite idea.'
const RECORDED_AS: Record<Result, Status> = {
  Recalled: 'Recalled',
  Hinted: 'Hinted',
  HintedRecalled: 'Hinted',
  Revealed: 'Revealed',
}
const RESULT_POSE: Record<Result, Pose> = {
  Recalled: 'giggling',
  Hinted: 'confused',
  HintedRecalled: 'excited',
  Revealed: 'approving',
}
const PHASE_POSE: Record<Exclude<Phase, 'result'>, Pose> = {
  idle: 'standby',
  recording: 'approving',
  ready: 'approving',
  processing: 'thinking',
}
const RESULT_ACT: Record<Result, KnowieAct> = { Recalled: 'hop', Hinted: 'tilt', HintedRecalled: 'hop', Revealed: 'breathe' }
const PHASE_ACT: Record<Exclude<Phase, 'result'>, KnowieAct> = { idle: 'breathe', recording: 'listen', ready: 'breathe', processing: 'ponder' }

const BAR_COUNT = 32
const SAMPLE_MS = 70
const DOUBLE_TAP_MS = 400
const FLAT = Array.from({ length: BAR_COUNT }, () => 0)

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden width="100%" height="100%">
    {children}
  </svg>
)
const CLOSE = svg(<path d="M6 6l12 12M18 6L6 18" strokeWidth="2" />)
const MIC = svg(
  <>
    <rect x="8.6" y="2" width="6.8" height="12.4" rx="3.4" fill="currentColor" stroke="none" />
    <path d="M5 10.6v.6a7 7 0 0 0 14 0v-.6M12 18.4V22M8.8 22h6.4" />
  </>,
)
const SEND = svg(<path d="M12 20V4.5M5 11.2L12 4.2l7 7" strokeWidth="3" />)
const REDO = svg(<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 3.6v4h4" />)
const CHECK = svg(<path d="M5 12.6l4.6 4.6L19.4 7" strokeWidth="3.2" />)
const HINT_MARK = svg(<path d="M12 5.5v8M12 18.4v.1" strokeWidth="3.4" />)
const PLAY = svg(<path d="M8 5.6v12.8L18.4 12z" fill="currentColor" />)
const PAUSE = svg(<path d="M8.5 6v12M15.5 6v12" strokeWidth="3.4" />)

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

// How loud a stretch of sound feels, 0-1: -52 dB (a quiet room) to -14 dB (a
// close voice). Raw amplitude would leave a normal voice near the floor.
const loudness = (power: number) => Math.min(1, Math.max(0, (10 * Math.log10(power + 1e-9) + 52) / 38))

// Loudness to bar heights, in the shape of the Figma waveform: neighbours are
// blended so syllables read as hills, dips inside a phrase are deepened, and the
// quiet and loud parts are spread over the full height. Silence stays flat.
function toBars(values: number[]): number[] {
  const blend = values.map((v, i) => ((values[i - 1] ?? v) + 2 * v + (values[i + 1] ?? v)) / 4)
  const soft = blend.map((v, i) => {
    const near = blend.slice(Math.max(0, i - 3), i + 4)
    return Math.max(0, v + 1.2 * (v - near.reduce((sum, n) => sum + n, 0) / near.length))
  })
  const sorted = soft.filter((v) => v > 0.1).sort((x, y) => x - y)
  const top = Math.max(0.5, sorted[sorted.length - 1] ?? 0)
  const low = Math.min(sorted[Math.floor(sorted.length * 0.1)] ?? 0, top * 0.72)
  return soft.map((v) => (0.06 + 0.94 * Math.min(1, Math.max(0, (v - low) / (top - low)))) * Math.min(1, v / 0.2))
}

// A whole take in BAR_COUNT steps: averaged when long, interpolated when short.
function resample(history: number[]): number[] {
  if (history.length === 0) return FLAT
  const span = history.length / BAR_COUNT
  return FLAT.map((_, i) => {
    if (span > 1) {
      const part = history.slice(Math.floor(i * span), Math.max(Math.floor(i * span) + 1, Math.floor((i + 1) * span)))
      return part.reduce((sum, v) => sum + v, 0) / part.length
    }
    const at = (i / (BAR_COUNT - 1)) * (history.length - 1)
    const from = Math.floor(at)
    return history[from] + ((history[from + 1] ?? history[from]) - history[from]) * (at - from)
  })
}
const barStyle = (value: number) => ({ '--v': value.toFixed(3) }) as CSSProperties

function SessionV2() {
  const router = useRouter()
  const params = useSearchParams()
  const isReview = params.get('review') === '1'
  // The Primer's "I can’t talk right now" and "Continue with text".
  const startsInText = !isReview && params.get('entry') === 'text'
  // Fixed at mount: recording a result shrinks what is "missed" mid-run.
  const [run] = useState<number[]>(() => (isReview ? missedTerms(readStore()) : TERMS.map((_, i) => i)))
  const [pos, setPos] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [mode, setMode] = useState<'voice' | 'text'>(() => (isReview ? readStore().inputMode : startsInText ? 'text' : 'voice'))
  const [result, setResult] = useState<Result | null>(null)
  const [isRetry, setIsRetry] = useState(false)
  const [micProblem, setMicProblem] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [seconds, setSeconds] = useState(0)
  const [take, setTake] = useState<{ url: string; bars: number[] } | null>(null)
  const [playedTo, setPlayedTo] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const termIndex = run[pos] ?? 0
  const term = TERMS[termIndex]
  const outcome = isReview ? 'Recalled' : term.scriptedOutcome
  const frameRef = useRef<HTMLDivElement>(null)
  const barsRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const capture = useRef<{
    stream: MediaStream
    recorder: MediaRecorder
    context: AudioContext
    analyser: AnalyserNode
    chunks: Blob[]
    history: number[]
    elapsedMs: number
    source: AudioNode
  } | null>(null)
  // Counts mic requests: a tap while one is open is ignored, and one that is
  // answered after the person moved on is dropped.
  const micRequest = useRef({ id: 0, isOpen: false })
  const movedOnAt = useRef(-Infinity)

  // A first run starts from nothing; a review keeps what the first run left.
  useEffect(() => {
    if (run.length === 0) router.replace('/v2')
    else if (isReview) startReview(run)
    else {
      resetStore()
      if (startsInText) recordInputMode('text')
    }
  }, [isReview, startsInText, run, router])

  const record = useCallback(
    (status: Status) => (isReview ? recordReviewResult : recordResult)(termIndex, status),
    [isReview, termIndex],
  )

  const release = useCallback(() => {
    micRequest.current = { id: micRequest.current.id + 1, isOpen: false }
    const c = capture.current
    if (!c) return
    capture.current = null
    if (c.recorder.state !== 'inactive') c.recorder.stop()
    c.stream.getTracks().forEach((track) => track.stop())
    void c.context.close()
  }, [])
  useEffect(() => release, [release])

  useEffect(() => {
    const url = take?.url
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [take])

  // The real microphone level drives the waveform, the halo, the glow and
  // Knowie while recording. Written straight to the DOM, not through state.
  useEffect(() => {
    if (phase !== 'recording') return
    const c = capture.current
    const frame = frameRef.current
    if (!c || !frame) return
    const data = new Float32Array(c.analyser.fftSize)
    let raf = 0
    let last = 0
    let previous = performance.now()
    let power = 0
    let frames = 0
    let smooth = 0
    const tick = (now: number) => {
      c.analyser.getFloatTimeDomainData(data)
      let sum = 0
      for (const v of data) sum += v * v
      const level = Math.min(1, Math.sqrt(sum / data.length) * 4)
      power += sum / data.length
      frames += 1
      smooth += (level - smooth) * 0.25
      frame.style.setProperty('--level', smooth.toFixed(3))
      c.elapsedMs += Math.max(0, now - previous)
      previous = now
      if (now - last >= SAMPLE_MS) {
        last = now
        c.history.push(loudness(power / frames))
        power = 0
        frames = 0
        setSeconds(c.elapsedMs / 1000)
        const recent = c.history.slice(-BAR_COUNT)
        const bars = toBars([...FLAT.slice(recent.length), ...recent])
        Array.from(barsRef.current?.children ?? []).forEach((bar, i) => {
          ;(bar as HTMLElement).style.setProperty('--v', bars[i].toFixed(3))
        })
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      frame.style.setProperty('--level', '0')
    }
  }, [phase])

  const showResult = useCallback(
    (next: Result) => {
      movedOnAt.current = performance.now()
      release()
      record(RECORDED_AS[next])
      setResult(next)
      setPhase('result')
    },
    [record, release],
  )

  useEffect(() => {
    if (phase !== 'processing') return
    const timer = setTimeout(() => showResult(isRetry ? 'HintedRecalled' : outcome), 1500)
    return () => clearTimeout(timer)
  }, [phase, isRetry, outcome, showResult])

  useEffect(() => {
    if (phase === 'result') titleRef.current?.focus({ preventScroll: true })
  }, [phase])

  function clearAttempt() {
    release()
    setTake(null)
    setTyped('')
    setSeconds(0)
    setPlayedTo(0)
    setIsPlaying(false)
    setResult(null)
  }

  async function startRecording() {
    if (micRequest.current.isOpen) return
    clearAttempt()
    setPhase('idle')
    micRequest.current.isOpen = true
    const { id } = micRequest.current
    const isStale = () => micRequest.current.id !== id
    try {
      const stream = await openMic()
      if (isStale()) return stream.getTracks().forEach((track) => track.stop())
      const context = new AudioContext()
      const analyser = context.createAnalyser()
      analyser.fftSize = 512
      const source = context.createMediaStreamSource(stream)
      source.connect(analyser)
      const recorder = new MediaRecorder(stream)
      const makeWav = await wavFallback(context, source, recorder).catch(() => null)
      if (isStale()) {
        stream.getTracks().forEach((track) => track.stop())
        return void context.close()
      }
      const chunks: Blob[] = []
      const history: number[] = []
      capture.current = { stream, recorder, context, analyser, chunks, history, elapsedMs: 0, source }
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data)
        // Only a stop tap (paused) has a take to show; a release has none.
        if (recorder.state !== 'paused') return
        const audio = makeWav?.() ?? new Blob(chunks, { type: recorder.mimeType })
        setTake({ url: URL.createObjectURL(audio), bars: toBars(resample(history)) })
        setPlayedTo(0)
        setPhase('ready')
      }
      recorder.start()
      setMicProblem(null)
      setMode('voice')
      recordInputMode('voice')
      setPhase('recording')
      micRequest.current.isOpen = false
    } catch (error) {
      if (isStale()) return
      micRequest.current.isOpen = false
      setMicProblem(isRefused(error) ? MIC_OFF : MIC_UNHEARD)
      switchToText()
    }
  }

  // Paused, not stopped, so Resume carries on the same take.
  function stop() {
    const recorder = capture.current?.recorder
    if (recorder?.state !== 'recording') return
    recorder.pause()
    recorder.requestData()
  }

  function resume() {
    audioRef.current?.pause()
    setIsPlaying(false) // The player is gone before its pause event arrives.
    const recorder = capture.current?.recorder
    // The mic went away while paused: there is no take left to carry on.
    if (recorder?.state !== 'paused') return void startRecording()
    recorder.resume()
    setPhase('recording')
  }

  function redo() {
    clearAttempt()
    setPhase('idle')
  }

  function send() {
    audioRef.current?.pause()
    release()
    setPhase('processing')
  }

  function switchToText() {
    release()
    setMode('text')
    recordInputMode('text')
    setResult(null)
    setTyped('')
    setPhase('idle')
  }

  function switchToVoice() {
    setMode('voice')
    recordInputMode('voice')
    setMicProblem(null)
  }

  function next() {
    if (pos + 1 >= run.length) {
      finishFirstRun()
      router.push(isReview ? '/v2/summary?variant=review' : '/v2/summary')
      return
    }
    movedOnAt.current = performance.now()
    clearAttempt()
    setIsRetry(false)
    setPos(pos + 1)
    setPhase('idle')
  }

  // Continue and "I don’t know" sit in the same place on either side of a
  // change of screen, so the second tap of a double tap would answer the next
  // term, or leave the answer, unseen.
  function dropDoubleTap(event: MouseEvent) {
    if (performance.now() - movedOnAt.current >= DOUBLE_TAP_MS) return
    event.preventDefault()
    event.stopPropagation()
  }

  function skip() {
    record('Skipped')
    next()
  }

  function togglePlay() {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) audio.pause()
    else audio.play().catch(() => setIsPlaying(false))
  }

  // V1's rule: 75 is the cap, 100 is kept for a review run's last result.
  const isEnd = isReview && phase === 'result' && pos + 1 === run.length
  const progress = String(isEnd ? 100 : Math.min(pos + 1, 3) * 25) as ProgressIndicatorProgress
  const canSkip = phase === 'idle' && !isRetry
  const showHint = isRetry && phase !== 'result'
  const tone = result === 'Recalled' || result === 'HintedRecalled' ? 'win' : result === 'Hinted' ? 'hint' : 'plain'
  const dontKnow = <Button variant="Tertiary" size="S" cta="I don’t know" onClick={() => showResult('Revealed')} />

  let message = term.revealMessage
  let eyebrow = ''
  if (result === 'Recalled') {
    eyebrow = isReview ? REVIEW_RECALLED_TITLE : 'On your own'
    if (mode === 'text') message = `You typed: “${typed.trim()}”`
    else message = term.recalledMessage
  } else if (result === 'HintedRecalled') eyebrow = 'With one hint'
  else if (result === 'Hinted') message = `No worries. ${HINT}`

  return (
    <div className="flex min-h-dvh items-center justify-center" style={{ background: 'var(--semantic-color-background-page)' }}>
      <div ref={frameRef} className={s.frame} data-phase={phase} data-result={result ?? undefined} onClickCapture={dropDoubleTap}>
        <div className={`${s.glow} ${s.glowVoice}`} />

        <StatusBar />
        <AppBar variant="leftIconButtonOnly" leftIcon={CLOSE} leftLabel="Close" onLeftClick={() => router.push('/v2')}>
          <div className="flex h-full w-full items-center">
            <ProgressIndicator thickness="16" progress={progress} label="Topic progress" />
          </div>
        </AppBar>
        <div className="shrink-0" style={{ padding: '0 var(--size-space-400)' }}>
          <Steps current={pos + 1} total={run.length} onSkip={skip} skipDisabled={!canSkip} />
        </div>

        <main className={s.stage}>
          <div className={s.stageInner}>
            <KnowiePeek
              pose={phase === 'result' && result ? RESULT_POSE[result] : PHASE_POSE[phase === 'result' ? 'idle' : phase]}
              act={phase === 'result' && result ? RESULT_ACT[result] : PHASE_ACT[phase === 'result' ? 'idle' : phase]}
              blinks={phase === 'idle'}
              burst={result === 'Recalled'}
            />
            <section key={pos} className={s.card}>
              <p className={s.ask}>{mode === 'text' ? 'Explain it in your own words' : 'Explain it out loud, in your own words'}</p>
              <h1 className={`${shared.display} ${s.term} ${showHint ? s.termSmall : ''}`}>{term.name}</h1>
              {showHint && <p className={s.hint}>{HINT}</p>}
            </section>
          </div>
        </main>

        <div className={s.dock} inert={phase === 'result'}>
          {mode === 'voice' ? (
            <>
              <div className={s.waveRow}>
                {phase === 'recording' && (
                  <div ref={barsRef} className={s.bars} aria-hidden>
                    {FLAT.map((_, i) => (
                      <span key={i} className={s.bar} />
                    ))}
                  </div>
                )}
                {phase === 'ready' && take && (
                  <div className={s.take}>
                    <button type="button" className={s.play} aria-label={isPlaying ? 'Pause recording' : 'Play recording'} onClick={togglePlay}>
                      {isPlaying ? PAUSE : PLAY}
                    </button>
                    <div className={s.bars} aria-hidden>
                      {take.bars.map((value, i) => (
                        <span key={i} className={s.bar} data-played={i / BAR_COUNT < playedTo} style={barStyle(value)} />
                      ))}
                    </div>
                    <span className={s.label}>{clock(seconds)}</span>
                    <audio
                      ref={audioRef}
                      src={take.url}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onTimeUpdate={(event) => setPlayedTo(event.currentTarget.currentTime / Math.max(seconds, 0.1))}
                      onEnded={() => setPlayedTo(0)}
                    />
                  </div>
                )}
              </div>

              <div className={s.status}>
                {phase === 'recording' && <span className={s.recDot} />}
                <span role="status">
                  {phase === 'idle' && <label htmlFor="circle" className={s.tapLabel}>{isRetry ? 'Try again' : 'Tap to speak'}</label>}
                  {phase === 'recording' && 'Recording…'}
                  {phase === 'ready' && 'Ready to send'}
                  {phase === 'processing' && 'Knowie is thinking…'}
                </span>
                {phase === 'recording' && <span>{clock(seconds)}</span>}
              </div>

              <div className={s.controls}>
                {phase === 'ready' && (
                  <span className={s.side} style={{ gridColumn: 1, gridRow: 1 }}>
                    <ButtonIcon variant="Secondary" size="L" id="redo" icon={REDO} label="Redo" onClick={redo} />
                  </span>
                )}
                <div className={s.circleWrap} style={{ gridRow: 1 }}>
                  <span className={s.halo} />
                  <span className={s.halo} />
                  {phase === 'recording' ? (
                    <button id="circle" type="button" className={s.circle} data-look="stop" aria-label="Tap to stop" onClick={stop}>
                      <span className={s.stop} />
                    </button>
                  ) : phase === 'ready' ? (
                    <button id="circle" type="button" className={s.circle} aria-label="Send" onClick={send}>
                      {SEND}
                    </button>
                  ) : phase === 'processing' ? (
                    <div className={s.circle} data-look="busy">
                      <span className={s.orbit} />
                      <span className={s.dots}>
                        <span />
                        <span />
                        <span />
                      </span>
                    </div>
                  ) : (
                    <button id="circle" type="button" className={s.circle} aria-label={isRetry ? 'Try again' : 'Tap to speak'} onClick={startRecording}>
                      {MIC}
                    </button>
                  )}
                </div>
                {phase === 'ready' && (
                  <span className={s.side} style={{ gridColumn: 3, gridRow: 1 }}>
                    <ButtonIcon variant="Secondary" size="L" id="resume" icon={MIC} label="Resume" onClick={resume} />
                  </span>
                )}
              </div>

              {phase === 'ready' ? (
                /* Labels, so tapping the word presses the button above it. */
                <div className={s.foot}>
                  <label htmlFor="redo" className={`${s.label} ${s.tapLabel} ${s.tapLabelSide}`}>Redo</label>
                  <label htmlFor="circle" className={`${s.label} ${s.tapLabel}`}>Send</label>
                  <label htmlFor="resume" className={`${s.label} ${s.tapLabel} ${s.tapLabelSide}`}>Resume</label>
                </div>
              ) : (
                <div className={s.footRow}>
                  {phase === 'recording' && <label htmlFor="circle" className={`${s.label} ${s.tapLabel}`}>Tap to stop</label>}
                  {phase === 'idle' && (
                    <>
                      <Button variant="Tertiary" size="S" cta="Type instead" onClick={switchToText} />
                      {dontKnow}
                    </>
                  )}
                </div>
              )}
            </>
          ) : (
            <form
              className={s.typing}
              onSubmit={(event) => {
                event.preventDefault()
                setPhase('processing')
              }}
            >
              {micProblem && <InlineAlert variant="Warning" showDescriptor={false} title={micProblem} />}
              <textarea
                className={s.field}
                aria-label="Your answer"
                placeholder="Type a short answer…"
                value={typed}
                readOnly={phase !== 'idle'}
                onChange={(event) => setTyped(event.target.value)}
              />
              <button type="submit" className={`${shared.display} ${shared.cta}`} disabled={!typed.trim() || phase !== 'idle'}>
                {phase === 'processing' ? 'Knowie is thinking…' : 'Submit'}
              </button>
              <div className={s.footRow} style={{ marginTop: 0 }}>
                {phase === 'idle' && (
                  <>
                    <Button variant="Tertiary" size="S" cta="Switch to voice" onClick={switchToVoice} />
                    {dontKnow}
                  </>
                )}
              </div>
            </form>
          )}
        </div>

        {phase === 'result' && result && (
          <section className={s.sheet} data-tone={tone} aria-labelledby="result-title">
            <div className={s.sheetHead}>
              {tone !== 'plain' && <span className={s.badge}>{tone === 'win' ? CHECK : HINT_MARK}</span>}
              <h2 id="result-title" ref={titleRef} tabIndex={-1} className={`${shared.display} ${s.sheetTitle}`}>
                {tone === 'win' ? 'Nice!' : tone === 'hint' ? 'Not quite yet.' : 'Here’s the answer.'}
              </h2>
              {result === 'Recalled' && <span className={`${shared.display} ${s.xp}`}>+{XP_PER_RECALLED} XP</span>}
            </div>
            <div>
              {eyebrow && <p className={s.eyebrow}>{eyebrow}</p>}
              <p className={s.message}>{message}</p>
            </div>
            {result === 'Hinted' ? (
              <div>
                <button
                  type="button"
                  className={`${shared.display} ${shared.cta}`}
                  onClick={() => {
                    setIsRetry(true)
                    if (mode === 'text') switchToText()
                    else void startRecording()
                  }}
                >
                  Try again
                </button>
                <div className={s.footRow}>
                  <Button
                    variant="Tertiary"
                    size="S"
                    cta={mode === 'text' ? 'Switch to voice' : 'Type instead'}
                    onClick={() => {
                      setIsRetry(true)
                      if (mode === 'text') {
                        redo()
                        switchToVoice()
                      } else switchToText()
                    }}
                  />
                  {dontKnow}
                </div>
              </div>
            ) : (
              <button type="button" className={`${shared.display} ${shared.cta}`} data-tone={tone} onClick={next}>
                Continue
              </button>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

export default function Page() {
  // Reads the browser's storage and microphone, so it renders on the client only.
  const mounted = useMounted()
  return <Suspense fallback={null}>{mounted ? <SessionV2 /> : null}</Suspense>
}
