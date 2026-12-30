import { AiQuizIcon } from '../homeIcons'
import s from './TopicNode.module.css'

interface TopicNodeProps {
  label: string
  isLocked?: boolean
  /** Left indent, a `var(--size-space-*)` value. */
  offset?: string
}

export function TopicNode({ label, isLocked = false, offset }: TopicNodeProps) {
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
