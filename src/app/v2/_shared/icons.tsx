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
// Figma's play-pause (13663:16094), the same shape as V1's Resume icon.
export const PLAY_PAUSE = svg(
  <path
    d="M17.25 6V18C17.25 18.1989 17.171 18.3897 17.0303 18.5303C16.8897 18.671 16.6989 18.75 16.5 18.75C16.3011 18.75 16.1103 18.671 15.9697 18.5303C15.829 18.3897 15.75 18.1989 15.75 18V6C15.75 5.80109 15.829 5.61032 15.9697 5.46967C16.1103 5.32902 16.3011 5.25 16.5 5.25C16.6989 5.25 16.8897 5.32902 17.0303 5.46967C17.171 5.61032 17.25 5.80109 17.25 6ZM21 5.25C20.8011 5.25 20.6103 5.32902 20.4697 5.46967C20.329 5.61032 20.25 5.80109 20.25 6V18C20.25 18.1989 20.329 18.3897 20.4697 18.5303C20.6103 18.671 20.8011 18.75 21 18.75C21.1989 18.75 21.3897 18.671 21.5303 18.5303C21.671 18.3897 21.75 18.1989 21.75 18V6C21.75 5.80109 21.671 5.61032 21.5303 5.46967C21.3897 5.32902 21.1989 5.25 21 5.25ZM13.5 12C13.5004 12.2495 13.4376 12.4951 13.3174 12.7138C13.1972 12.9325 13.0236 13.1172 12.8128 13.2506L4.545 18.5147C4.32002 18.6585 4.06054 18.7393 3.79367 18.7487C3.5268 18.758 3.26232 18.6955 3.02784 18.5677C2.79336 18.44 2.59748 18.2516 2.46066 18.0223C2.32383 17.7929 2.25108 17.5311 2.25 17.2641V6.73594C2.25108 6.4689 2.32383 6.20706 2.46066 5.97774C2.59748 5.74842 2.79336 5.56004 3.02784 5.43226C3.26232 5.30449 3.5268 5.242 3.79367 5.25133C4.06054 5.26067 4.32002 5.34147 4.545 5.48531L12.8128 10.7494C13.0236 10.8828 13.1972 11.0675 13.3174 11.2862C13.4376 11.5049 13.5004 11.7505 13.5 12ZM11.9831 12L3.75 6.7575V17.2434L11.9831 12Z"
    fill="currentColor"
    stroke="none"
  />,
)
export const EYE = svg(
  <>
    <path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z" />
    <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
  </>,
  '2.6',
)
export const SKIP = svg(<path d="M6 6.2v11.6L15 12zM18.6 6v12" />, '2.6')
