import type { CSSProperties } from 'react'
import Image from 'next/image'
import s from './shared.module.css'

// Knowie looking over the edge of the card that follows it in the layout.
// All poses stay mounted so a change of pose is a cut, never a reload.

export type KnowiePose = 'standby' | 'approving' | 'thinking' | 'giggling' | 'confused' | 'excited'
/** `listen` follows the `--level` custom property (0-1) set by an ancestor. */
export type KnowieAct = 'breathe' | 'listen' | 'ponder' | 'hop' | 'tilt'

const POSES: KnowiePose[] = ['standby', 'approving', 'thinking', 'giggling', 'confused', 'excited']

const BIT_COLORS = ['green-bold', 'brand-bold', 'magenta-bold', 'blue-bold', 'coral-bold', 'green-on-subtle']
const BITS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2
  const reach = 120 + ((i * 37) % 60)
  return {
    '--c': `var(--semantic-color-accent-${BIT_COLORS[i % BIT_COLORS.length]})`,
    '--x': `${Math.round(Math.cos(angle) * reach)}px`,
    '--y': `${Math.round(Math.sin(angle) * reach * 0.8 - 30)}px`,
    '--r': `${(i % 2 ? 1 : -1) * (140 + i * 20)}deg`,
    '--d': `${160 + (i % 4) * 30}ms`,
  } as CSSProperties
})

interface KnowiePeekProps {
  pose: KnowiePose
  /** `L` is the Primer's hero, `M` every other screen. */
  size?: 'M' | 'L'
  act?: KnowieAct
  blinks?: boolean
  burst?: boolean
}

export function KnowiePeek({ pose, size = 'M', act = 'breathe', blinks = false, burst = false }: KnowiePeekProps) {
  return (
    <div className={s.knowie} data-act={act} data-size={size}>
      {burst && (
        <div className={s.burst} aria-hidden>
          {BITS.map((style, i) => (
            <span key={i} className={s.bit} style={style} />
          ))}
        </div>
      )}
      <div className={s.body}>
        {POSES.map((name) => (
          <span key={name} className={s.pose} data-on={name === pose}>
            <Image src={`/images/${name}.svg`} alt="" fill sizes="300px" loading="eager" style={{ objectFit: 'contain' }} />
          </span>
        ))}
        {blinks && (
          <span className={s.blink}>
            <Image src="/images/giggling.svg" alt="" fill sizes="300px" style={{ objectFit: 'contain' }} />
          </span>
        )}
      </div>
    </div>
  )
}
