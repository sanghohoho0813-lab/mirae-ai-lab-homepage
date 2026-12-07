// 가는 선 아이콘 — 고객사 이야기 · 서비스 선택에서 이모지 대신(대표님 방향 2026-12-07: 아기자기함보다 고급스럽게).
// 24×24 · 선 굵기 1.6 · 끝 둥글게 · 색은 부모 글자색(currentColor). 장식이므로 화면 읽기에서는 숨긴다.
import type { ReactNode } from 'react'

const P: Record<string, ReactNode> = {
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  truck: (
    <>
      <path d="M2.5 6.5h11v9.5h-11zM13.5 9.5h4.2l3.3 3.4V16h-7.5" />
      <circle cx="6.5" cy="17.5" r="1.7" />
      <circle cx="17" cy="17.5" r="1.7" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19c.4-3 2.9-5 6-5s5.6 2 6 5" />
      <circle cx="17" cy="9" r="2.3" />
      <path d="M16.6 14.1c2.3.3 4 2 4.4 4.6" />
    </>
  ),
  file: (
    <>
      <path d="M7 3h7l4 4v14H7z" />
      <path d="M14 3v4h4M10 11.5h5M10 15h5" />
    </>
  ),
  folderSearch: (
    <>
      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
      <circle cx="13.5" cy="12.5" r="2.3" />
      <path d="m15.2 14.2 1.8 1.8" />
    </>
  ),
  rocket: (
    <>
      <path d="M8.5 15.5c3-1.2 7.6-5 10.5-11.5-6.5 2.9-10.3 7.5-11.5 10.5z" />
      <path d="M8 12.5 4.5 11.8 7.4 8.5h3.7M11.5 16l.7 3.5 3.3-2.9v-3.7M5 19l2.4-2.4" />
      <circle cx="14.6" cy="9.4" r="1.3" />
    </>
  ),
  sparkle: (
    <>
      <path d="M11 3.5l1.7 4.4 4.3 1.6-4.3 1.7L11 15.5l-1.7-4.3L5 9.5l4.3-1.6z" />
      <path d="M18 14.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="5" />
      <path d="M8.6 12.8 7.3 21l4.7-2.4 4.7 2.4-1.3-8.2" />
    </>
  ),
  coins: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.5" />
      <path d="M5 6v5c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 11v5c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5" />
    </>
  ),
  shieldCheck: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
      <path d="m9 12 2.1 2.1L15.3 10" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
      <path d="M12 8.5v4.5M12 16h.01" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z" />
      <path d="M9 8h6M9 11.5h6M9 15h3" />
    </>
  ),
  signDoc: (
    <>
      <path d="M13 21H6V3h9l4 4v5" />
      <path d="M15 3v4h4M9 9h3M9 12.5h5" />
      <path d="m14 20 .8-2.8 4.7-4.7 2 2-4.7 4.7z" />
    </>
  ),
  clipboardUser: (
    <>
      <path d="M9 3.5h6v3H9zM8 5H5.5v16h13V5H16" />
      <circle cx="12" cy="11.5" r="2.2" />
      <path d="M8.5 18c.6-1.8 2-2.8 3.5-2.8s2.9 1 3.5 2.8" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.2 1 2V16h5v-.1c0-.8.3-1.5 1-2A6 6 0 0 0 12 3z" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9M17 6l3 3M14.5 8.5l2 2" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  landmark: (
    <>
      <path d="M3 9.5 12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
      <path d="M8 6H5.5A2.5 2.5 0 0 0 8 10M16 6h2.5A2.5 2.5 0 0 1 16 10M12 13v4M8.5 20.5h7M10 17h4" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3.5 21 8l-9 4.5L3 8z" />
      <path d="m3 12 9 4.5 9-4.5M3 16l9 4.5 9-4.5" />
    </>
  ),
  flask: (
    <>
      <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" />
      <path d="M7.4 14h9.2" />
    </>
  ),
  refund: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4.5v4h4" />
      <path d="M12 8v8M14.4 10c-.3-.9-1.2-1.4-2.4-1.4-1.4 0-2.4.7-2.4 1.6 0 2.3 4.8 1.2 4.8 3.6 0 .9-1 1.6-2.4 1.6-1.2 0-2.1-.5-2.4-1.4" />
    </>
  ),
  ban: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m6 6 12 12" />
    </>
  ),
  folder: (
    <>
      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
      <path d="M8 13h8" />
    </>
  ),
  cpu: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
      <rect x="10" y="10" width="4" height="4" rx=".6" />
      <path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5h6v2M3 12.5h18" />
    </>
  ),
  chart: <path d="M4 20V11M10 20V5M16 20v-6M3 20.5h18" />,
  code: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />,
  route: (
    <>
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="6" r="2" />
      <path d="M8 18h6.5a3 3 0 0 0 0-6h-5a3 3 0 0 1 0-6H16" />
    </>
  ),
}

export type IconName = keyof typeof P

export default function LineIcon({ name, className = 'h-6 w-6', strokeWidth = 1.6 }: { name: string; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {P[name] ?? P.sparkle}
    </svg>
  )
}

/** 카카오톡 기본 프로필처럼 — 회색빛 파란 네모 안 흰 사람 모양 */
export function KakaoAvatar({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center overflow-hidden rounded-[10px] bg-[#A7BACB] ${className}`}>
      <svg viewBox="0 0 24 24" className="h-[78%] w-[78%] translate-y-[12%]" fill="#fff">
        <circle cx="12" cy="8.5" r="4.2" />
        <path d="M3.5 22c.9-4.6 4.3-7.3 8.5-7.3s7.6 2.7 8.5 7.3z" />
      </svg>
    </span>
  )
}
