import type { CSSProperties, Ref } from 'react'
import { PAUSE, PLAY } from './icons'
import s from './AudioScrubber.module.css'

export const BAR_COUNT = 32

interface RecordingProps {
  state: 'Recording'
  /** Bar heights, 0-1. Session leaves them flat and writes each bar's `--v` through `barsRef`. */
  bars?: number[]
  barsRef?: Ref<HTMLDivElement>
}
interface TakeProps {
  state: 'Default' | 'Playing'
  bars: number[]
  /** How much of the take has played, 0-1. */
  playedTo?: number
  /** The take's length, such as "0:07". */
  time: string
  onToggle?: () => void
}
export type AudioScrubberProps = RecordingProps | TakeProps

const FLAT = Array.from({ length: BAR_COUNT }, () => 0)
const barStyle = (value: number) => ({ '--v': value.toFixed(3) }) as CSSProperties

function LiveBars({ bars, barsRef }: RecordingProps) {
  return (
    <div ref={barsRef} className={s.bars} aria-hidden>
      {(bars ?? FLAT).map((value, i) => (
        <span key={i} className={s.bar} style={bars && barStyle(value)} />
      ))}
    </div>
  )
}

/** The live waveform while recording, then the player for the take. */
export function AudioScrubber(props: AudioScrubberProps) {
  if (props.state === 'Recording') return <LiveBars {...props} />
  const { state, bars, playedTo = 0, time, onToggle } = props
  const isPlaying = state === 'Playing'
  return (
    <div className={s.take}>
      <button type="button" className={s.play} aria-label={isPlaying ? 'Pause recording' : 'Play recording'} onClick={onToggle}>
        {isPlaying ? PAUSE : PLAY}
      </button>
      <div className={s.bars} aria-hidden>
        {bars.map((value, i) => (
          <span key={i} className={s.bar} data-played={i / bars.length < playedTo} style={barStyle(value)} />
        ))}
      </div>
      <span className={s.time}>{time}</span>
    </div>
  )
}
