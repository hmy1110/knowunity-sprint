import type { ReactNode } from 'react'

// The V2 line icons more than one part uses.
const svg = (children: ReactNode, strokeWidth = '2.4') => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden width="100%" height="100%">
    {children}
  </svg>
)
export const CLOSE = svg(<path d="M6 6l12 12M18 6L6 18" strokeWidth="2" />)
export const MIC = svg(
  <>
    <rect x="8.6" y="2" width="6.8" height="12.4" rx="3.4" fill="currentColor" stroke="none" />
    <path d="M5 10.6v.6a7 7 0 0 0 14 0v-.6M12 18.4V22M8.8 22h6.4" />
  </>,
)
export const SEND = svg(<path d="M12 20V4.5M5 11.2L12 4.2l7 7" strokeWidth="3" />)
export const REDO = svg(<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 3.6v4h4" />)
export const CHECK = svg(<path d="M5 12.6l4.6 4.6L19.4 7" strokeWidth="3.2" />)
export const HINT_MARK = svg(<path d="M12 5.5v8M12 18.4v.1" strokeWidth="3.4" />)
export const PLAY = svg(<path d="M8 5.6v12.8L18.4 12z" fill="currentColor" />)
export const PAUSE = svg(<path d="M8.5 6v12M15.5 6v12" strokeWidth="3.4" />)
export const EYE = svg(
  <>
    <path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z" />
    <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
  </>,
  '2.6',
)
export const SKIP = svg(<path d="M6 6.2v11.6L15 12zM18.6 6v12" />, '2.6')
