import { MIC, SEND } from './icons'
import s from './RecordButton.module.css'

export type RecordButtonLook = 'mic' | 'stop' | 'send' | 'busy'

interface RecordButtonProps {
  look: RecordButtonLook
  /** The accessible name. `busy` is not a button and has none. */
  label?: string
  id?: string
  className?: string
  onClick?: () => void
}

/** Figma: `recordButton V2`. The halo follows `--level` (0-1), set by an ancestor. */
export function RecordButton({ look, label, id, className = '', onClick }: RecordButtonProps) {
  return (
    <div className={`${s.wrap} ${className}`} data-look={look}>
      <span className={s.halo} />
      <span className={s.halo} />
      {look === 'busy' ? (
        <div className={s.circle} data-look="busy">
          <span className={s.orbit} />
          <span className={s.dots}>
            <span />
            <span />
            <span />
          </span>
        </div>
      ) : (
        <button id={id} type="button" className={s.circle} data-look={look} aria-label={label} onClick={onClick}>
          {look === 'stop' ? <span className={s.stop} /> : look === 'send' ? SEND : MIC}
        </button>
      )}
    </div>
  )
}
